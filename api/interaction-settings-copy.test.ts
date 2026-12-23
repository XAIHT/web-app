import { describe, expect, it } from 'vitest';
import { translations } from '@/i18n/translations';
import { developerInstallation, installationSteps } from '@/i18n/installation';
import { editions } from '@/i18n/editions';

describe('current interaction settings marketing', () => {
  it.each(['en', 'es'] as const)('features the shared settings in the existing %s surfaces', lang => {
    const copy = translations[lang];
    for (const surface of [copy.tlamatini.overview.p2,
      copy.home.tools.items.find(item => item.id === 'codebase')!.desc]) {
      expect(surface).toContain('Config -> Live Editor & Terminater');
    }
    for (const tab of [lang === 'es' ? 'Editor en vivo' : 'Live Editor', 'Terminater', lang === 'es' ? 'Voz' : 'Voice']) {
      expect(copy.tlamatini.overview.p2).toContain(tab);
    }
    expect(copy.liveEditor.benefits[1].desc).toContain('40–250 WPM');
    expect(copy.liveEditor.benefits[1].desc).toContain('0–3');
    expect(copy.terminater.intro).toContain('20–250 WPM');
    expect(copy.terminater.intro).toContain(lang === 'es' ? 'Yo siempre presiono Enter' : 'I always press Enter');
    expect(copy.ascii.phrases.some(phrase => phrase.includes('Config -> Live Editor & Terminater'))).toBe(true);
    expect(copy.home.tools.items.find(item => item.id === 'codebase')!.desc).toMatch(/detail, and optional suggestions|detalle y sugerencias/);
  });

  it.each(['en', 'es'] as const)('explains safe previews and preference ownership in %s', lang => {
    const overview = translations[lang].tlamatini.overview.p2;
    for (const text of (lang === 'es' ? ['Estándar', 'Aprendizaje guiado', 'Vista previa', 'Guardar', 'Cancelar', 'Escape'] : ['Standard', 'Guided learning', 'Preview', 'Save', 'Cancel', 'Escape'])) {
      expect(overview).toContain(text);
    }
    expect(overview).toMatch(/changes no file and runs no command|no edita archivos ni ejecuta comandos/);
    expect(overview).toMatch(/next action|siguiente acción/);
    expect(overview).toMatch(/your account across chat and both workflow panels|en tu cuenta .*para el chat y ambos paneles/);
    expect(overview).toMatch(/typing speeds and font sizes|velocidad de escritura y el tamaño de letra/);
    expect(overview).toContain(lang === 'es' ? 'Restablecer todos los ajustes de la interfaz…' : 'Reset all interface settings…');
    expect(overview).toMatch(/chats, files, flows and models|chats, archivos, flujos y modelos/);
    const install = installationSteps(lang).install_tlamatini;
    expect(install).toContain(lang === 'es' ? 'Acerca de → Buscar actualizaciones' : 'About → Check for updates');
    expect(install).toContain(lang === 'es' ? 'todas las cuentas' : 'all accounts');
    expect(install).toContain(lang === 'es' ? 'Tlamatini-Spanish.exe' : 'Tlamatini.exe');
    expect(install).toContain('pkg.zip');
    expect(overview).toMatch(/Opening settings stops tutoring|Abrir ajustes detiene la tutoría/);
    const terminal = translations[lang].home.tools.items.find(item => item.id === 'browser_desktop')!.desc;
    expect(terminal).toMatch(/without killing the process|sin matar el proceso/);
    expect(terminal).toMatch(/defaults affect new terminals|rigen en terminales nuevas/);
    const workflows = translations[lang].terminater.views[2].desc;
    expect(workflows).toMatch(/older flows keep explicit values|flujos anteriores conservan valores explícitos/);
    expect(workflows).toMatch(/Manual Enter and narration|Enter manual y narración/);
  });

  it.each(['en', 'es'] as const)('distinguishes optional browser narration from Talker in %s', lang => {
    const copy = translations[lang];
    expect(copy.terminater.benefits[1].desc).toMatch(/separate from Talker|distinta de Talker/);
    expect(copy.terminater.benefits[1].desc).toMatch(/mute and microphone listening take priority|silencio y escucha del micrófono tienen prioridad/);
    const voice = copy.home.tools.items.find(item => item.id === 'talker')!.desc;
    expect(voice).toContain(lang === 'es' ? 'Config -> Voz' : 'Config -> Voice');
    expect(voice).toContain('Continue without voice');
    expect(voice).toContain('Stop');
    expect(voice).toMatch(/secret-marked text and private handoff input are not narrated|no narra texto marcado secreto ni entradas privadas/);
    expect(voice).toMatch(/prevents overlapping speech|evita voces superpuestas/);
    expect(copy.terminater.benefits[1].desc).toMatch(/wait for narration to finish first|esperar a que termine la narración/);
  });

  it('keeps setup pinned to one version with explicit virtual-environment commands', () => {
    const setup = Object.values(installationSteps('en')).join('\n');
    expect(setup).toContain(editions.en.releaseUrl);
    const developer = developerInstallation('en');
    expect(developer).toContain(editions.en.sourceUrl);
    expect(developer).toContain('python.exe Tlamatini/manage.py createsuperuser');
    expect(setup).toContain('change the password immediately');
    expect(developer).not.toContain('Activate.ps1');
    expect(setup).toContain('docs/model_configuration.md');
    expect(setup).toContain('Catalog of Prompts');
    expect(setup).toContain(editions.en.installerName);
    for (const lang of ['en', 'es'] as const) {
      expect(JSON.stringify(translations[lang])).not.toMatch(/source version|versión fuente/i);
      expect(translations[lang].tlamatini.installation.desc).toContain('Ollama');
    }
  });
});
