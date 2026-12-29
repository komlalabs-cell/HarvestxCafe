import fs from 'node:fs'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
fs.mkdirSync('public/vendor',{recursive:true})
fs.copyFileSync('node_modules/qrcode-generator/dist/qrcode.js','public/vendor/qr.js')
fs.copyFileSync('node_modules/@google/model-viewer/dist/model-viewer.min.js','public/vendor/model.js')
globalThis.FileReader=class {async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}}
await import('./models.js')
