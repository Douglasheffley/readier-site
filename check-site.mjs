import {readFileSync, readdirSync, statSync, existsSync} from 'node:fs';
import {resolve, relative, dirname, join} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('dist');
const files=[];
function walk(folder){for(const name of readdirSync(folder)){const path=join(folder,name);statSync(path).isDirectory()?walk(path):files.push(path)}}
walk(root);
const routes=['index.html','premium/index.html','billing/return/index.html','privacy/index.html','support/index.html','terms/index.html','404.html'];
const storeUrl='https://chromewebstore.google.com/detail/readier/ibnjmipkhodijgemhkookeajhoaflfhd';
for(const name of routes){
  const path=join(root,name),html=readFileSync(path,'utf8');
  assert.match(html,/<html lang="en">/);assert.match(html,/<title>[^<]+Readier|<title>Readier/);
  assert.match(html,/<h1>/);assert.match(html,/name="viewport"/);
  assert.match(html,/class="brand-mark" aria-hidden="true"/,'Use the R logo as the initial in the wordmark');
  assert.match(html,/aria-label="Readier home"/,'The combined wordmark needs an accessible name');
  assert.doesNotMatch(html,/<span>Readier<\/span>/,'Do not duplicate the R beside a full text wordmark');
  assert.doesNotMatch(html,/Your information, explained|A little help, when you need it|Let’s get you unstuck|Privacy or security\?|Email privately/);
  if(name!=='404.html')assert(html.includes(`rel="canonical" href="https://readierapp.com/${name==='index.html'?'':name.replace('index.html','')}"`),'Canonical URL must use the active Readier domain');
  assert.doesNotMatch(html,/<script\b|<form\b|\bonclick=|5\.9\.\d+|Chrome Store/);
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const value=match[1];
    if(value.includes('chromewebstore.google.com'))assert.equal(value,storeUrl,'Use only the supplied Readier listing, not a search or another extension');
    if(/^(?:https?:|mailto:)/.test(value))continue;
    const [url,anchor]=value.split('#');
    let target=url?resolve(url.startsWith('/')?root:dirname(path),url.replace(/^\//,'')):path;
    assert(!relative(root,target).startsWith('..'),'Public link escapes static root');
    if(url.endsWith('/'))target=join(target,'index.html');
    assert(existsSync(target),`${name} links to missing ${value}`);
    if(anchor){const body=readFileSync(target,'utf8');assert(body.includes(`id="${anchor}"`),`Missing #${anchor}`)}
  }
}
for(const path of files){assert(!/\.(?:zip|pdf|docx|json|map)$/i.test(path),'Non-public asset');assert(!/profile\.json|answers\.json|\.env/.test(path),'Private data');}
const privacy=readFileSync(join(root,'privacy/index.html'),'utf8');
const css=readFileSync(join(root,'site.css'),'utf8');
assert.match(css,/\.brand-mark\s*\{[^}]*overflow:\s*visible/,'The offset R logo must not clip at its container edges');
const support=readFileSync(join(root,'support/index.html'),'utf8');
const home=readFileSync(join(root,'index.html'),'utf8');
assert(home.includes(`class="button" href="${storeUrl}" aria-describedby="download-note">Download now</a>`),'Homepage download must open the Readier store listing');
assert.match(home,/href="\/support\/#install-edge"/,'Show Edge instructions beside the download button');
assert.match(home,/desktop Chrome and Microsoft Edge/);
assert.doesNotMatch(home+support,/Coming to the Chrome Web Store|Readier will be available/,'Remove superseded installation copy');
assert.match(support,/<details id="install-edge" open>/,'Edge instructions must be visible when linked directly');
for(const phrase of ['Get extension','Allow extensions from other stores','Add extension','support.microsoft.com/en-us/edge/add-turn-off-or-remove-extensions-in-microsoft-edge'])assert(support.includes(phrase),`Missing Edge instruction: ${phrase}`);
assert.match(support,/current version does not submit applications automatically/);
assert.match(support,/future premium plan/);
assert.match(support,/not available today/);
for(const phrase of ['Readierofficial@outlook.com','not encrypted','Erase all data','Microsoft Outlook','before submission','passive','health','website'])assert(privacy.includes(phrase),`Missing privacy disclosure: ${phrase}`);
const headers=readFileSync(join(root,'_headers'),'utf8');assert(headers.includes("script-src 'none'"));
console.log(JSON.stringify({routes:routes.length,files:files.length,links:'passed',metadata:'passed',no_site_scripts_or_forms:true}));
