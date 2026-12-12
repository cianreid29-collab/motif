"""Parcours Pattern dans Chromium. Lancer depuis la racine avec Python et Playwright."""
import base64
import json
import os
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
mic = """
Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {value:async()=>{
  const ctx=new AudioContext(), output=ctx.createMediaStreamDestination();
  const oscillator=ctx.createOscillator();
  oscillator.connect(output);
  oscillator.start();
  await ctx.resume();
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
    teacher.on('pageerror', lambda error: errors.append(str(error)))
    teacher.on('dialog', lambda d: d.accept(d.default_value or 'Pattern'))
    teacher.route('**/*', static)
    teacher.add_init_script(mic)
    teacher.goto('https://pattern.test/')
    teacher.set_input_files('#load', root / 'exemple.motif')
    teacher.locator('[data-record]').wait_for()
    assert not teacher.locator('[data-gain]').is_visible()
    teacher.select_option('#mode75', 'advanced')
    rack = teacher.locator('.voiceRack').first
    rack.locator('summary').click()
    rack.get_by_text('Voix claire').click()
    rack.locator('input[type=range]').nth(4).fill('18')
    rack.locator('button.primary').click()
    teacher.get_by_text('FX · Voix · actif').first.wait_for()
    rack.locator('summary').click()
    with teacher.expect_download() as track:
        rack.get_by_text('MP3 de la piste').click()
    assert track.value.path().stat().st_size > 1000
    teacher.locator('[data-gain]').fill('-12')
    teacher.locator('[data-record]').click()
    teacher.wait_for_function("document.querySelector('meter').value > 30")
    teacher.wait_for_timeout(850)
    teacher.locator('[data-stop]').click()
    teacher.locator('[data-take]').wait_for()
    peak = teacher.locator('.voiceStudio audio').evaluate("""async a=>{
      const ctx=new OfflineAudioContext(1,1,44100);
      const b=await ctx.decodeAudioData(await (await fetch(a.src)).arrayBuffer());
      return Math.max(...b.getChannelData(0).slice(0,20000));
    }""")
    assert .1 < peak < .4, peak
    teacher.locator('.voiceSetup summary').click()
    for key, value in dict(prompt='Speak now', limit='1', script='I [live] here.',
                           words='chorus | Refrain', criteria='Pronunciation').items():
        teacher.locator(f'.voiceSetup [name={key}]').fill(value)
    teacher.select_option('.voiceSetup [name=model]', 'Couplet 2')
    with teacher.expect_download() as saved:
        teacher.eval_on_selector('#save', 'e=>e.click()')
    project = json.loads(saved.value.path().read_text())
    assert project['sources'][0]['voiceFX']['drive'] == 18
    assert project['oral']['model'] == 'Couplet 2'
    with teacher.expect_download() as worksheet:
        teacher.eval_on_selector('#export', 'e=>e.click()')

    student = browser.new_page(viewport={'width': 390, 'height': 820})
    student.on('pageerror', lambda error: errors.append(str(error)))
    student.add_init_script(mic)
    student.context.set_offline(True)
    student.route('https://student.test/', lambda route: route.fulfill(
        path=worksheet.value.path(), content_type='text/html'))
    student.goto('https://student.test/')
    assert student.locator('[data-model] option:checked').inner_text() == 'Couplet 2'
    assert not student.locator('[data-gain]').is_visible()
    student.get_by_text('Listen & Fill', exact=True).click()
    word = student.get_by_label('Mot manquant')
    word.fill('live')
    word.blur()
    assert word.get_attribute('aria-invalid') == 'false'
    student.get_by_text('Reveal Transcript', exact=True).click()
    student.get_by_text('Révéler une ligne').click()
    student.get_by_text('I live here.', exact=True).wait_for()
    student.get_by_text('Autoévaluation', exact=True).click()
    student.get_by_text('Pronunciation').click()
    for number, action in enumerate(['record', 'shadow', 'role'], 1):
        student.locator(f'[data-{action}]').click()
        student.wait_for_function(
            "n=>document.querySelector('[data-takes]').length===n", arg=number, timeout=15000)
    student.select_option('[data-takes]', label='Prise 2')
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
    include.check()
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
    assert not errors, errors
    print('Pattern OK · effets, gain, activités, MP3 et remise hors ligne')
    browser.close()
