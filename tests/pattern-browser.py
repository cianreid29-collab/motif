"""Parcours Pattern dans Chromium. Lancer depuis la racine avec Python et Playwright."""
import base64
import json
import os
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
mic = """
Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {configurable:true,value:async()=>{
  const ctx=new AudioContext(), output=ctx.createMediaStreamDestination();
  const oscillator=ctx.createOscillator();
  oscillator.connect(output);
  oscillator.start();
  await ctx.resume();
  window.micTrack=output.stream.getAudioTracks()[0];
  return output.stream;
}});
"""


def static(route):
    path = route.request.url.removeprefix('https://pattern.test/') or 'index.html'
    target = (root / path).resolve()
    if target.is_relative_to(root) and target.is_file():
        route.fulfill(path=target)
    else:
        route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or which('chromium'))
    errors = []
    teacher = browser.new_page(reduced_motion='reduce')
    teacher.set_default_timeout(10000)
    teacher.on('pageerror', lambda error: errors.append(str(error)))
    teacher.on('dialog', lambda d: d.accept(d.default_value or 'Pattern'))
    teacher.route('**/*', static)
    teacher.add_init_script(mic)
    teacher.goto('https://pattern.test/')
    teacher.set_input_files('#load', root / 'exemple.motif')
    teacher.locator('[data-tab=record]').click()
    teacher.locator('[data-record]').wait_for()
    assert teacher.locator('[data-gain]').is_visible()
    assert not teacher.locator('[data-monitor]').is_visible()
    teacher.locator('[data-gain]').fill('-12')
    teacher.locator('[data-record]').click()
    teacher.wait_for_function("document.querySelector('.voiceStudio meter').value > 30")
    teacher.wait_for_timeout(800)
    teacher.locator('.voiceStudio [data-stop]').click()
    teacher.locator('[data-take]').wait_for()
    assert .1 < teacher.locator('.voiceStudio audio').evaluate('''async a=>{
      const ctx=new OfflineAudioContext(1,1,44100);
      const b=await ctx.decodeAudioData(await (await fetch(a.src)).arrayBuffer());
      return Math.max(...b.getChannelData(0).slice(0,20000));
    }''') < .4
    teacher.locator('[data-delete]').click()
    with teacher.expect_download() as plain_sheet:
        teacher.eval_on_selector('#export', 'e=>e.click()')
    blank = browser.new_page()
    blank.route('https://plain.test/', lambda route: route.fulfill(
        path=plain_sheet.value.path(), content_type='text/html'))
    blank.goto('https://plain.test/')
    blank.locator('.readerNav81').wait_for()
    assert not blank.get_by_text('Exercice', exact=True).is_visible()
    blank.close()
    teacher.locator('[data-tab=edit]').click()
    teacher.select_option('#mode75', 'advanced')
    rack = teacher.locator('.voiceRack').first
    rack.locator('summary').click()
    rack.locator('[data-fx-listen]').click()
    rack.get_by_text('Voix claire').click()
    rack.locator('[data-fx-dry]').click()
    assert rack.locator('[data-fx-dry]').get_attribute('aria-pressed') == 'true'
    rack.locator('[data-fx-dry]').click()
    rack.locator('input[type=range]').nth(4).fill('18')
    rack.locator('button.primary').click()
    teacher.get_by_text('FX · Voix · actif').first.wait_for()
    rack.locator('summary').click()
    with teacher.expect_download() as track:
        rack.get_by_text('MP3 de la piste').click()
    assert track.value.path().stat().st_size > 1000
    teacher.locator('[data-tab=record]').click()
    assert teacher.locator('[data-gain]').input_value() == '-12'
    monitor = teacher.locator('[data-monitor]')
    assert not monitor.is_checked()
    monitor.check()
    teacher.wait_for_function("document.querySelector('.voiceStudio meter').value > 30")
    teacher.locator('.voiceStudio [data-volume]').fill('8')
    teacher.locator('[data-record]').click()
    teacher.wait_for_function("document.querySelector('.voiceStudio meter').value > 30")
    teacher.wait_for_timeout(850)
    teacher.locator('.voiceStudio [data-pause]').click()
    teacher.locator('.voiceStudio [data-pause]').click()
    teacher.locator('.voiceStudio [data-stop]').click()
    teacher.locator('[data-take]').wait_for()
    assert not monitor.is_checked()
    assert teacher.evaluate("micTrack.readyState") == 'ended'
    peak = teacher.locator('.voiceStudio audio').evaluate("""async a=>{
      const ctx=new OfflineAudioContext(1,1,44100);
      const b=await ctx.decodeAudioData(await (await fetch(a.src)).arrayBuffer());
      return Math.max(...b.getChannelData(0).slice(0,20000));
    }""")
    assert .1 < peak < .4, peak
    teacher.locator('[data-tab=activities]').click()
    teacher.locator('[data-family="2"]').click()
    teacher.locator('[data-goal=respond]').click()
    teacher.locator('[data-help-fields] summary').click()
    for key, value in dict(prompt='Speak now', limit='1', script='I [live] here.',
                           words='chorus | Refrain', criteria='Pronunciation').items():
        teacher.locator(f'.voiceSetup [name={key}]').fill(value)
    teacher.select_option('.voiceSetup [name=model]', 'Couplet 2')
    with teacher.expect_download() as saved:
        teacher.eval_on_selector('#save', 'e=>e.click()')
    project = json.loads(saved.value.path().read_text())
    assert project['sources'][0]['voiceFX']['drive'] == 18
    assert project['oral']['model'] == 'Couplet 2'
    assert project['oral']['activity'] == 'respond'
    teacher.locator('[data-try]').click()
    frame = teacher.frame_locator('.studentPreviewDialog[open] iframe')
    frame.get_by_text('Speak now', exact=True).wait_for()
    teacher.locator('.studentPreviewDialog[open] .previewBar').get_by_text('Fermer', exact=True).click()
    with teacher.expect_download() as worksheet:
        teacher.eval_on_selector('#export', 'e=>e.click()')

    student = browser.new_page(viewport={'width': 390, 'height': 820}, has_touch=True, is_mobile=True)
    student.set_default_timeout(9000)
    student.on('pageerror', lambda error: errors.append(str(error)))
    student.add_init_script(mic)
    student.context.set_offline(True)
    student.route('https://student.test/', lambda route: route.fulfill(
        path=worksheet.value.path(), content_type='text/html'))
    student.goto('https://student.test/')
    assert student.locator('[data-title]').inner_text() == 'Couplet 2'
    assert not student.locator('[data-gain]').is_visible()
    assert student.locator('.readerNav81 [aria-pressed=true]').inner_text() == 'Exercice'
    for width, height in [(390, 844), (844, 390), (768, 1024), (1280, 800)]:
        student.set_viewport_size(dict(width=width, height=height))
        for tab in ['Document', 'Écoutes', 'Exercice']:
            student.get_by_role('button', name=tab, exact=True).click()
            assert student.evaluate("document.body.scrollWidth <= innerWidth")
            assert student.locator('.voiceStudio').is_visible() == (tab == 'Exercice')
            if tab == 'Écoutes':
                assert student.locator('.listen81 button').first.bounding_box()['y'] < height/2
    student.set_viewport_size(dict(width=390, height=844))
    student.get_by_text('Aides et autoévaluation', exact=True).click()
    student.get_by_text('Compléter les mots manquants', exact=True).click()
    word = student.get_by_label('Mot manquant')
    word.fill('live')
    word.blur()
    assert word.get_attribute('aria-invalid') == 'false'
    student.get_by_text('Afficher le texte', exact=True).click()
    student.get_by_text('Révéler une ligne').click()
    student.get_by_text('I live here.', exact=True).wait_for()
    student.get_by_text('Autoévaluation', exact=True).click()
    student.get_by_text('Pronunciation').click()
    student.get_by_text('Aides et autoévaluation', exact=True).click()
    student.locator('[data-listen]').click()
    for number, action in enumerate(['record', 'shadow', 'role'], 1):
        if number > 1:
            student.locator('[data-step="1"]').click()
            if not student.locator('[data-practice]').evaluate('s=>s.open'):
                student.locator('[data-practice] summary').click()
        student.locator(f'[data-{action}]').click()
        student.locator('[data-stop]').wait_for()
        assert student.locator('.readerSubmit').is_disabled()
        assert student.get_by_role('button', name='Écoutes', exact=True).is_disabled()
        student.wait_for_function(
            "n=>document.querySelector('[data-takes]').length===n", arg=number, timeout=15000)
    student.select_option('[data-takes]', label='Prise 2')
    student.get_by_text('Autres options', exact=True).click()
    student.locator('[data-compare]').click()
    student.wait_for_function("document.querySelector('[data-take] audio').ended", timeout=15000)
    with student.expect_download() as mp3:
        student.locator('.voiceStudio [data-download]').click()
    student.get_by_role('button', name='Rendre mon travail').click()
    include = student.locator('[data-attach] input')
    assert not include.is_checked()
    submit = student.locator('dialog[open] [data-download]')
    with student.expect_download() as plain:
        submit.click()
    assert 'voiceIndex' not in json.loads(plain.value.path().read_text())['studentMarks']
    student.get_by_role('button', name='Fermer').click()
    student.locator('[data-give]').click()
    include.wait_for()
    assert include.is_checked()
    for key, value in dict(firstName='Test', lastName='Nom', className='6B').items():
        student.locator(f'input[name={key}]').fill(value)
    with student.expect_download() as answer:
        submit.click()
    path = answer.value.path()
    data = json.loads(path.read_text())
    marks = data['studentMarks']
    assert marks['criteria'] == ['Pronunciation']
    encoded = data['sources'][marks['voiceIndex']]['data'].split(',', 1)[1]
    assert base64.b64decode(encoded) == mp3.value.path().read_bytes()
    teacher.locator('.voiceInbox summary').click()
    teacher.set_input_files('.voiceInbox input', dict(
        name='response.motif', mimeType='application/json', buffer=path.read_bytes()))
    teacher.locator('.voiceInbox audio').wait_for()
    assert '6B · Nom · Test' in teacher.locator('.voiceInbox').inner_text()
    teacher.set_input_files('#load', dict(
        name='response.motif', mimeType='application/json', buffer=path.read_bytes()))
    teacher.wait_for_function("document.querySelector('#status').textContent.includes('Travail élève')")
    # Une seconde fiche avec l’autre objectif, sans les champs d’aide.
    teacher.locator('[data-delete-activity]').click()
    teacher.locator('[data-goal=compare]').click()
    teacher.locator('[name=prompt]').fill('')
    if not teacher.locator('[data-help-fields]').evaluate('s=>s.open'):
        teacher.locator('[data-help-fields] summary').click()
    for key in ('script', 'words', 'criteria'):
        teacher.locator(f'.voiceSetup [name={key}]').fill('')
    teacher.locator('[name=limit]').fill('1')
    with teacher.expect_download() as comparison:
        teacher.eval_on_selector('#export', 'e=>e.click()')
    second = browser.new_page(reduced_motion='reduce')
    second.set_default_timeout(12000)
    second.on('pageerror', lambda error: errors.append(str(error)))
    second.add_init_script(mic)
    second.context.set_offline(True)
    second.route('https://compare.test/', lambda route: route.fulfill(
        path=comparison.value.path(), content_type='text/html'))
    second.goto('https://compare.test/')
    second.get_by_text('Compare ta voix au modèle', exact=True).wait_for()
    second.locator('[data-listen]').click()
    second.locator('[data-record]').click()
    second.locator('[data-example]').click()
    second.wait_for_selector('[data-example][aria-pressed=true]')
    second.locator('[data-mine]').click()
    second.wait_for_selector('[data-mine][aria-pressed=true]')
    assert second.locator('[data-example]').get_attribute('aria-pressed') == 'false'
    second.locator('[data-compare]').click()
    second.wait_for_function("document.querySelector('[data-take] audio').ended")
    assert not second.locator('[data-give]').is_visible()
    # Une autorisation tardive ne doit pas démarrer le micro après annulation.
    teacher.evaluate('''() => {
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {configurable:true,value:async()=>{
        const ctx=new AudioContext(), output=ctx.createMediaStreamDestination();
        const oscillator=ctx.createOscillator();
        oscillator.connect(output);
        oscillator.start();
        await ctx.resume();
        window.micTrack=output.stream.getAudioTracks()[0];
        await new Promise(resolve=>window.approve=resolve);
        return output.stream;
      }});
    }''')
    teacher.locator('[data-tab=record]').click()
    teacher.get_by_text('Répéter avec un extrait', exact=True).click()
    teacher.locator('[data-practice]>summary').click()
    teacher.locator('[data-shadow]').click()
    teacher.wait_for_function('!!window.approve')
    teacher.locator('[data-practice]>summary').click()
    teacher.wait_for_function("!document.querySelector('[data-record]').disabled")
    teacher.evaluate('approve()')
    teacher.wait_for_function("micTrack.readyState==='ended'")
    # Si le micro physique disparaît, le flux Web Audio doit aussi s’arrêter.
    teacher.evaluate('window.approve=null')
    teacher.locator('[data-record]').click()
    teacher.wait_for_function('!!window.approve')
    teacher.evaluate('approve()')
    teacher.wait_for_function("document.querySelector('.voiceStudio meter').value > 30")
    teacher.wait_for_timeout(800)
    teacher.evaluate("micTrack.stop();micTrack.dispatchEvent(new Event('ended'))")
    teacher.locator('[data-take]').wait_for()
    assert 'incomplète' in teacher.locator('.voiceStudio [role=status]').inner_text()
    assert not errors, errors
    print('Pattern OK · effets, gain, activités, MP3 et remise hors ligne')
    browser.close()
