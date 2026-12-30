// Szyfruje link do rozliczenia ze Splitki kodem grupy i wpisuje wynik do app.js.
// Użycie: node narzedzia/kod-rozliczen.mjs < plik-z-linkiem   (kod wypisuje na ekran, nie zapisuje go nigdzie)
import {readFileSync,writeFileSync} from 'node:fs';import {randomInt,webcrypto as c} from 'node:crypto';
const link=readFileSync(0,'utf8').trim();if(!/^https:\/\/rachunki\.expo\.app\/(?!group\/)\S+$/.test(link))throw Error('To nie jest link do rozliczenia');
const Z='23456789ABCDEFGHJKMNPQRSTUVWXYZ',kod=Array.from({length:8},()=>Z[randomInt(Z.length)]).join('');
const s=c.getRandomValues(new Uint8Array(16)),i=c.getRandomValues(new Uint8Array(12)),b=x=>Buffer.from(x).toString('base64');
const k=await c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:1e6},await c.subtle.importKey('raw',new TextEncoder().encode(kod),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt']);
const d=await c.subtle.encrypt({name:'AES-GCM',iv:i},k,new TextEncoder().encode(link)),f=new URL('../app.js',import.meta.url),a=readFileSync(f,'utf8'),n=a.replace(/const ZAM=\{[^}]*\};/,`const ZAM={s:'${b(s)}',i:'${b(i)}',d:'${b(d)}'};`);
if(n===a)throw Error('Nie znalazłem ZAM w app.js');writeFileSync(f,n);console.log(kod.slice(0,4)+'-'+kod.slice(4));
