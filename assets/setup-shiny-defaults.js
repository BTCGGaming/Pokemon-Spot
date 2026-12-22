/* Prefer unlocked Shiny appearances in team setup while retaining each individual's choice. */
globalThis.installSetupShinyDefaults = function () {
  'use strict';
  if (globalThis.setupShinyDefaults) return;

  const ownsShiny = id => profile.shinyUnlocked.includes(baseSpeciesId(Number(id)));
  const preferred = id => {
    if (!ownsShiny(id)) return false;
    const preference = profile.teamPreferences[id];
    // Older saves already store explicit true/false choices. Keep either value intact.
    return typeof preference?.shiny === 'boolean' ? preference.shiny : true;
  };
  const synchronizeDefaults = () => {
    if (mode !== 'formal') return;
    for (const id of profile.shinyUnlocked) {
      // Bypass the focused-slot overrides: changing a species default must not
      // rewrite another selected individual of that species.
      if (preferred(id)) Set.prototype.add.call(selectedShiny, id);
      else Set.prototype.delete.call(selectedShiny, id);
    }
  };

  const style = document.createElement('style');
  style.id = 'setup-shiny-star-style';
  style.textContent = `
    #setup #teamCards .dex-shiny-star{position:absolute;right:.35cqw;bottom:.3cqw;z-index:2;width:1.3cqw;height:1.3cqw;line-height:1;font-size:1.3cqw;font-family:Arial,sans-serif;color:#ffd34a;text-shadow:-1px -1px #73501a,1px -1px #73501a,-1px 1px #73501a,1px 1px #73501a;pointer-events:none}
    #setup #teamCards [data-shiny-card] .card-name{max-width:calc(100% - 2.1cqw)}
  `;
  document.head.append(style);
  const previousCard = card;
  card = function (mon, group, ...args) {
    const html = previousCard.call(this, mon, group, ...args);
    if (group !== 'member' || mode !== 'formal' || mon.previewOnly || !preferred(mon.id)) return html;
    const label = musicLabel('色違', 'Shiny');
    return html.replace('<button ', '<button data-shiny-card ')
      .replace(/aria-label="([^"]*)"/, (_, value) => 'aria-label="' + value + ' · ' + label + '"')
      .replace('</button>', '<span class="dex-shiny-star" aria-hidden="true">★</span></button>');
  };

  const previousRenderSetup = renderSetup;
  let artworkKey = '';
  renderSetup = function (...args) {
    synchronizeDefaults();
    const nextKey = JSON.stringify([
      mode, teamForms.signature(),
      profile.shinyUnlocked,
      profile.shinyUnlocked.map(id => [id, preferred(id)])
    ]);
    if (artworkKey !== nextKey) {
      artworkKey = nextKey;
      $('teamCards').dataset.unlocked = '';
    }
    return previousRenderSetup(...args);
  };

  const previousObserveArtwork = observeDexArtwork;
  observeDexArtwork = function (grid) {
    if (grid !== $('teamCards')) return previousObserveArtwork(grid);
    dexArtworkObservers.get(grid)?.disconnect();
    const images = grid.querySelectorAll('[data-dex-art]');
    const load = image => {
      const id = Number(image.dataset.dexArt), mon = speciesById(id);
      image.removeAttribute('data-dex-art');
      image.src = sprite({...teamForms.catalog(mon),shiny:mode==='formal'&&preferred(id)});
    };
    if (typeof IntersectionObserver !== 'function') {
      images.forEach(load);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !grid.contains(target)) continue;
        observer.unobserve(target);
        load(target);
      }
    }, { root: grid, rootMargin: '60px 0px' });
    dexArtworkObservers.set(grid, observer);
    images.forEach(image => observer.observe(image));
  };

  // Keep additive preference fields when nature/ability controls save settings.
  rememberMemberSettings = function (id) {
    const prior = profile.teamPreferences[id];
    const preference = { ...prior, ...selectedTraits.get(id) };
    // Nature/ability edits before the first Shiny unlock are not an explicit
    // request for normal artwork. Keep legacy boolean choices when present.
    if (ownsShiny(id) || typeof prior?.shiny === 'boolean' || prior?.shinyCustomized) {
      preference.shiny = selectedShiny.has(id);
    } else {
      delete preference.shiny;
    }
    profile.teamPreferences[id] = preference;
    saveProfile();
    renderSetup();
  };
  $('teamMemberDetails').addEventListener('click', event => {
    const option = event.target.closest('[data-shiny-version]');
    if (!option || option.disabled || mode !== 'formal' || musicScreen !== 'setup') return;
    const id = configuringMember;
    profile.teamPreferences[id] = {
      ...profile.teamPreferences[id],
      shiny: option.dataset.shinyVersion === 'shiny',
      shinyCustomized: true
    };
  }, true);

  globalThis.setupShinyDefaults = { ownsShiny, preferred, synchronizeDefaults };
};
