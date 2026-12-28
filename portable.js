import fs from 'node:fs'
import {seed} from './lib/menu.js'
fs.cpSync('public','showcase',{recursive:true})
let src=fs.readFileSync('public/app.js','utf8')
let data=seed();delete data.subs
src=src.slice(0,src.indexOf('async function api('))+'async function api(action="read"){if(action!=="read")throw Error("Read-only menu preview");return {...'+JSON.stringify(data)+',now:Date.now(),role:""}}\n'+src.slice(src.indexOf('async function refresh('))
fs.writeFileSync('showcase/app.js',src)
