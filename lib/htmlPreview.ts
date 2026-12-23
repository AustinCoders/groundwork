const BASE_STYLE =
  "body{margin:0;padding:12px;font:15px/1.5 system-ui,sans-serif;color:#1f2430;background:#fff}" +
  "button,input,select,textarea{font:inherit}";

const CONSOLE_BRIDGE =
  "<script>(function(){" +
  "var send=function(kind,args){try{parent.postMessage({type:'console',payload:{kind:kind,text:Array.prototype.map.call(args,function(v){if(typeof v==='string')return v;try{return JSON.stringify(v)}catch(e){return String(v)}}).join(' ')}},'*')}catch(e){}};" +
  "['log','info','warn','error'].forEach(function(kind){var original=console[kind];console[kind]=function(){send(kind,arguments);return original.apply(console,arguments)}});" +
  "addEventListener('error',function(event){send('error',[event.message])});" +
  "addEventListener('submit',function(event){event.preventDefault();send('system',['The form was submitted (the preview does not send it anywhere).'])});" +
  "document.addEventListener('click',function(event){var link=event.target instanceof Element?event.target.closest('a[href^=\"#\"]'):null;if(!link||event.defaultPrevented)return;event.preventDefault();location.hash=link.getAttribute('href')});" +
  "})();</script>";

export function htmlPreviewDocument(markup: string): string {
  const trimmed = markup.trim();
  const isFullDocument = /^<!doctype html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed);
  if (!isFullDocument) {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${BASE_STYLE}</style>${CONSOLE_BRIDGE}</head><body>${trimmed}</body></html>`;
  }
  const anchor =
    trimmed.match(/<head(\s[^>]*)?>/i) ?? trimmed.match(/<html(\s[^>]*)?>/i) ?? trimmed.match(/^<!doctype[^>]*>/i);
  const at = anchor && anchor.index !== undefined ? anchor.index + anchor[0].length : 0;
  return trimmed.slice(0, at) + CONSOLE_BRIDGE + trimmed.slice(at);
}
