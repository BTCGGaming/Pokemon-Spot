(() => {
  'use strict';
  const languages=Object.freeze(['zh-Hant','zh-Hans','en']);
  const normalize=value=>languages.includes(value)?value:'en';
  const convert=OpenCC.Converter({from:'tw',to:'cn'});
  const sources=new Map(),english=new Map(),simplified=new Map();
  function remember(map,key,value){
    if(key===value||map.has(key))return;
    if(map.size>=16384)map.delete(map.keys().next().value);
    map.set(key,value);
  }
  function simplify(text){
    if(typeof text!=='string')return text;
    if(!/[\u3400-\u9fff]/u.test(text))return text;
    if(simplified.has(text))return simplified.get(text);
    const result=convert(text);
    remember(simplified,text,result);remember(sources,result,text);
    return result;
  }
  function localize(zh,en,language){
    remember(sources,en,zh);remember(english,zh,en);
    return normalize(language)==='en'?en:normalize(language)==='zh-Hans'?simplify(zh):zh;
  }
  const source=text=>sources.get(text)??text;
  const api=globalThis.gameLocales={languages,normalize,simplify,localize,source,english:text=>english.get(text)};
  globalThis.installGameLocales=()=>{
    if(document.getElementById('languagePicker'))return;
    const dialog=document.createElement('dialog');
    dialog.id='languagePicker';dialog.setAttribute('aria-labelledby','languagePickerTitle');
    dialog.setAttribute('translate','no');
    dialog.innerHTML='<h2 id="languagePickerTitle">LANGUAGE</h2><div class="language-choices">'+languages.map(language=>'<button type="button" data-language-choice="'+language+'" aria-pressed="false"></button>').join('')+'</div><form method="dialog"><button id="languagePickerClose"></button></form>';
    document.body.append(dialog);
    const optionNames={
      'zh-Hant':['繁體中文','簡體中文','英文'],
      'zh-Hans':['繁体中文','简体中文','英文'],
      en:['Traditional Chinese','Simplified Chinese','English']
    };
    api.syncControls=()=>{
      const language=normalize(settings.language),names=optionNames[language];
      document.title=localize('寶可夢拉霸 POKEMON SLOT','POKEMON SLOT',language);
      for(const id of ['gameLanguage','pauseLanguage']){
        const select=document.getElementById(id);if(!select)continue;
        select.setAttribute('translate','no');
        for(const option of select.options)option.textContent=names[languages.indexOf(option.value)]??option.value;
        select.value=language;
        const label=document.querySelector('label[for="'+id+'"]');if(label)label.textContent='LANGUAGE';
      }
      for(const button of dialog.querySelectorAll('[data-language-choice]')){
        button.textContent=names[languages.indexOf(button.dataset.languageChoice)];
        button.setAttribute('aria-pressed',String(button.dataset.languageChoice===language));
      }
      document.getElementById('languagePickerClose').textContent=localize('關閉','Close',language);
    };
    api.setLanguage=value=>{
      const language=normalize(value);
      settings.language=language;
      saveSettings();
      render(false);
      if(!document.getElementById('setup').hidden)renderSetup();
      api.syncControls();
      globalThis.refreshGameLanguage?.(true);
      globalThis.dispatchEvent(new CustomEvent('slot-language-changed',{detail:{language}}));
    };
    api.openPicker=()=>{
      api.syncControls();
      if(!dialog.open)dialog.showModal();
      dialog.querySelector('[data-language-choice="'+normalize(settings.language)+'"]').focus();
    };
    dialog.querySelectorAll('[data-language-choice]').forEach(button=>button.onclick=()=>{
      api.setLanguage(button.dataset.languageChoice);dialog.close();
    });
    api.syncControls();
  };
})();
