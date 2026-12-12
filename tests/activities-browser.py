"""Tester une séquence complète hors ligne avec Chromium et Playwright."""
import json
import os
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def local(route):
    key = route.request.url.removeprefix('https://pattern.test/') or 'index.html'
    target = (root / key).resolve()
    if target.is_relative_to(root) and target.is_file():
        route.fulfill(path=target)
    else:
        route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or which('chromium'))
    errors = []
    t = browser.new_page(reduced_motion='reduce')
    t.set_default_timeout(7000)
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('dialog', lambda d: d.accept(d.default_value or 'Parcours'))
    t.route('**/*', local)
    t.goto('https://pattern.test/')
    t.set_input_files('#load', root / 'exemple.motif')
    t.locator('[data-tab=edit]').wait_for()
    t.locator('[data-tab=edit]').press('End')
    assert t.locator('#activityBuilder').is_visible()
    assert t.locator('#atelierSources').is_visible()
    assert not t.locator('#editor').is_visible()
    assert not t.locator('.voiceStudio').is_visible()
    # Les extraits restent directement utilisables pendant la création du parcours.
    clip = t.locator('#clips [data-clip]').first
    clip.click()
    t.locator('#transportToggle[aria-label="Pause"]').wait_for()
    clip.click()
    t.locator('#transportToggle[aria-label="Lecture"]').wait_for()
    clip.click(button='right')
    t.get_by_role('menuitem', name='Modifier', exact=True).click()
    t.locator('#clipEditCancel').click()
    assert t.locator('#editor').is_visible()
    t.locator('[data-tab=record]').click()
    t.locator('#returnToWave').click()
    assert t.locator('#editor').is_visible()
    t.locator('[data-tab=activities]').click()
    builder = t.locator('#activityBuilder')

    def add(family, goal, **fields):
        builder.locator(f'[data-family="{family}"]').click()
        builder.locator(f'[data-goal={goal}]').click()
        if 'limit' in fields:
            builder.locator('[data-help-fields] summary').click()
        for name, value in fields.items():
            field = builder.locator(f'[name={name}]')
            if field.evaluate('f=>f.tagName==="SELECT"'):
                field.select_option(value)
            else:
                field.fill(value)
        if goal == 'match':
            for i, (clip, label) in enumerate([('Refrain', 'Yes'), ('Couplet 2', 'No')]):
                builder.locator('[data-matches] select').nth(i).select_option(clip)
                builder.locator('[data-matches] input').nth(i).fill(label)
        assert builder.locator('[data-try]').is_enabled(), builder.inner_text()
        builder.locator('[data-finish]').click()

    add(0, 'truth', prompt='He lives in London.', answer='False')
    add(0, 'choose', options='Bus\nTrain', answer='Train', prompt='How?')
    builder.locator('[data-up]').last.click()
    add(0, 'pairs', options='ship\nsheep', answer='sheep')
    add(0, 'odd', options='one\ntwo\nred', answer='red')
    add(0, 'order', options='First\nLast')
    add(0, 'match')
    add(1, 'write', answer='Good morning!')
    add(2, 'read', prompt='Good morning', limit='1')
    add(2, 'describe', prompt='What can you see?', limit='1')
    add(2, 'dialogue', prompt='Your turn.')
    with t.expect_download() as save:
        t.eval_on_selector('#save', 'b=>b.click()')
    project = json.loads(save.value.path().read_text())
    assert project['oral']['activity'] == 'choose'
    assert len(project['oral']['more']) == 9
    builder.locator('[data-delete-activity]').first.click()
    t.set_input_files('#load', dict(name='parcours.motif', mimeType='application/json',
                                   buffer=save.value.path().read_bytes()))
    t.wait_for_function("document.querySelectorAll('[data-edit]').length===10")
    with t.expect_download() as worksheet:
        t.eval_on_selector('#export', 'b=>b.click()')
    s = browser.new_page(viewport=dict(width=360, height=800), has_touch=True, is_mobile=True)
    s.set_default_timeout(8000)
    s.on('pageerror', lambda e: errors.append(str(e)))
    s.context.set_offline(True)
    s.add_init_script("""Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{
      const ctx=new AudioContext(), out=ctx.createMediaStreamDestination(), tone=ctx.createOscillator();
      tone.connect(out);tone.start();await ctx.resume();return out.stream;
    }})""")
    s.route('https://student.test/', lambda route: route.fulfill(
        path=worksheet.value.path(), content_type='text/html'))
    s.goto('https://student.test/')
    card = s.locator('.quiz:visible')
    forward = s.get_by_role('button', name='Activité suivante')
    back = s.get_by_role('button', name='Activité précédente')

    def check():
        card.locator('[data-check]').click()
        assert 'Bravo' in card.inner_text()
        assert s.evaluate('document.body.scrollWidth <= innerWidth')
        forward.click()

    card.get_by_text('▶ Écouter').click()
    s.locator('footer .toggle[aria-label="Pause"]').wait_for()
    card.get_by_text('▶ Écouter').click()
    s.locator('footer .toggle[aria-label="Lecture"]').wait_for()
    card.get_by_text('Bus').click()
    card.locator('[data-check]').click()
    assert 'essaie' in card.inner_text()
    for answer in ['Train', 'False', 'sheep', 'red']:
        card.get_by_text(answer, exact=True).click()
        check()
    card.get_by_label('Monter First').click()
    check()
    card.locator('select').nth(0).select_option('Yes')
    card.locator('select').nth(1).select_option('No')
    check()
    card.locator('textarea').fill('good MORNING')
    check()
    back.click()
    assert card.locator('textarea').input_value() == 'good MORNING'
    forward.click()
    voice = s.locator('.voiceStudio:visible')
    for activity in ('Lis à voix haute', 'Décris cette image'):
        assert activity in voice.inner_text()
        assert not voice.locator('[data-listen]').is_visible()
        voice.locator('[data-record]').click()
        voice.locator('[data-pause]').wait_for()
        assert forward.is_disabled()
        voice.locator('[data-take]').wait_for()
        forward.click()
    assert 'Complète le dialogue' in voice.inner_text()
    assert voice.locator('[data-listen]').is_visible()
    assert forward.is_disabled()
    back.click()
    voice.locator('[data-give]').click()
    assert '2 prises' in s.locator('[data-attach]').inner_text()
    for name in ['className', 'lastName', 'firstName']:
        s.locator(f'input[name={name}]').fill('Test')
    with s.expect_download() as handin:
        s.locator('dialog[open] [data-download]').click()
    marks = json.loads(handin.value.path().read_text())['studentMarks']
    assert [r['step'] for r in marks['recordings']] == [8, 9]
    assert len(marks['responses']) == 7 and all(r['correct'] for r in marks['responses'])
    t.locator('.voiceInbox summary').click()
    t.set_input_files('.voiceInbox input', dict(name='remise.motif', mimeType='application/json',
                                               buffer=handin.value.path().read_bytes()))
    t.locator('.voiceInbox p').get_by_text('good MORNING', exact=False).wait_for()
    assert t.locator('.voiceInbox select option').count() == 3
    assert not errors, errors
    print('Parcours OK · 10 activités, réouverture, fiche mobile hors ligne, réponses et deux MP3')
    # Lire à voix haute ne nécessite pas de piste ni de zone audio.
    read_only = dict(pages=project['pages'], clips=[], sources=[], zones=[],
                     oral=dict(activity='read', prompt='Read this aloud.'))
    t.set_input_files('#load', dict(name='lecture.motif', mimeType='application/json',
                                   buffer=json.dumps(read_only).encode()))
    t.wait_for_function("document.querySelectorAll('[data-edit]').length===1")
    with t.expect_download() as reading:
        t.eval_on_selector('#export', 'b=>b.click()')
    lesson = browser.new_page()
    lesson.on('pageerror', lambda e: errors.append(str(e)))
    lesson.route('https://read.test/', lambda route: route.fulfill(
        path=reading.value.path(), content_type='text/html'))
    lesson.goto('https://read.test/')
    lesson.locator('[data-record]').wait_for()
    assert not lesson.get_by_text('Écoutes', exact=True).is_visible()
    assert not errors, errors
    print('Lecture sans extrait OK')
