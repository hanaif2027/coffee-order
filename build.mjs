import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const server="https://coffee-cheongna-hq.supergrain64.chatgpt.site"
await build({entryPoints:['src/index.tsx'],bundle:true,outfile:'app.js',jsx:'automatic',minify:true,legalComments:'eof',define:{COFFEE_SERVER:JSON.stringify(server),'process.env.NODE_ENV':'"production"'}})
const css=readFileSync("src/globals.css","utf8")
 .replaceAll('url(/Hana','url(https://cdn.jsdelivr.net/gh/webfontbox/hana/Hana')
 .replaceAll('url(/coffee.webp)','url(./coffee.webp)')
writeFileSync("style.css",css)
const version=createHash("sha256").update(readFileSync('app.js')).update(css).digest('hex').slice(0,10)
writeFileSync("index.html",readFileSync("src/index.html","utf8").replaceAll("__VERSION__",version))
