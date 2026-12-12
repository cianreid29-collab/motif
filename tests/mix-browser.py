"""Depuis la racine du dépôt, python3 tests/mix-browser.py (Chromium et Playwright)."""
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
    page = browser.new_page(reduced_motion='reduce')
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda d: d.accept(d.default_value or 'Mix'))
    page.route('**/*', local)
    page.goto('https://pattern.test/')
    page.set_input_files('#load', root / 'exemple.motif')
    page.locator('[data-record]').wait_for()
    mixer = page.locator('#patternMixer')
    assert not mixer.is_visible()
    page.select_option('#mode75', 'advanced')
    mixer.locator('summary').click()
    channels = mixer.locator('fieldset')
    assert channels.count() == 2
    mixer.locator('[data-play]').click()
    page.wait_for_function("document.querySelector('#patternMixer .mixMaster meter').value > 5")
    page.wait_for_function("+document.querySelector('#patternMixer .mixTransport input').value>0")
    mixer.locator('[data-play]').click()
    position = mixer.locator('.mixTransport input')
    paused = float(position.input_value())
    assert paused > 0
    page.wait_for_timeout(150)
    assert float(position.input_value()) == paused
    mixer.locator('[data-play]').click()
    page.wait_for_function("t=>+document.querySelector('#patternMixer .mixTransport input').value > t", arg=paused)
    channels.first.locator('[data-solo]').click()
    page.wait_for_function("document.querySelectorAll('#patternMixer fieldset meter')[1].value===0")
    # Sur la tonalité constante de la piste A, le fader FX de sortie doit
    # affecter le mix en cours, même avant d'appliquer les effets à la piste.
    rack = page.locator('.voiceRack').first
    rack.locator('summary').click()
    level = mixer.locator('.mixMaster meter').evaluate("e=>e.value")
    rack.get_by_label('Sortie', exact=True).fill('-18')
    page.wait_for_function(
        "db=>document.querySelector('#patternMixer .mixMaster meter').value < db-15", arg=level)
    rack.locator('[data-fx-undo]').click()
    page.wait_for_function(
        "db=>document.querySelector('#patternMixer .mixMaster meter').value > db-3", arg=level)
    channels.first.locator('[data-volume]').fill('-6')
    channels.first.locator('[data-pan]').fill('100')
    mixer.locator('.mixMaster input').fill('-3')
    mixer.locator('[data-stop]').click()
    assert float(position.input_value()) == 0
    with page.expect_download() as exported:
        mixer.locator('[data-export]').click()
    mp3 = exported.value.path().read_bytes()
    assert exported.value.suggested_filename.endswith('.mp3')
    assert mp3[3] >> 6 != 3  # Un signal panoramiqué à droite doit conserver deux canaux.
    page.route('https://mix.test/', lambda r: r.fulfill(
        body=mp3, content_type='audio/mpeg', headers={'Access-Control-Allow-Origin': '*'}))
    powers = page.evaluate("""async ()=>{
      const ctx=new OfflineAudioContext(2,1,44100);
      const b=await ctx.decodeAudioData(await (await fetch('https://mix.test/')).arrayBuffer());
      return [0,1].map(i=>b.getChannelData(i).reduce((sum,x)=>sum+x*x,0)/b.length);
    }""")
    assert powers[1] > 1e-6 and powers[0] < powers[1]/100, powers
    with page.expect_download() as saved:
        page.eval_on_selector('#save', 'e=>e.click()')
    data = json.loads(saved.value.path().read_text())
    assert data['mixMaster'] == -3
    assert data['sources'][0]['mix'] == dict(volume=-6, pan=100, mute=False, solo=True)
    channels.first.locator('[data-mute]').click()
    assert channels.first.locator('[data-solo]').get_attribute('aria-pressed') == 'false'
    page.set_input_files('#load', dict(
        name='mix.motif', mimeType='application/json', buffer=saved.value.path().read_bytes()))
    page.wait_for_function("document.querySelector('#patternMixer [data-solo]').ariaPressed==='true'")
    assert mixer.locator('.mixMaster input').input_value() == '-3'
    page.set_viewport_size(dict(width=390, height=800))
    assert mixer.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    assert not errors, errors
    print('Pattern OK · lecture, reprise, effets en direct, solo, panoramique, export stéréo et sauvegarde')
    browser.close()
