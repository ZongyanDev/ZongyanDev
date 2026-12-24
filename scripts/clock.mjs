import { readFile, writeFile } from 'node:fs/promises'
import { refreshAdventure } from './advent.mjs'

const raw=await readFile('README.md','utf8')
const next=refreshAdventure(raw)
if(raw!==next) await writeFile('README.md',next)
