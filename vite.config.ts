import { defineConfig, type Plugin, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'

// Dev only: the browser discovers unbundled modules one import level at a
// time, costing a network round trip per level. Walk the module graph on the
// server and list every module as a modulepreload, so the browser fetches
// them all in parallel straight after the HTML.
function preloadDevModuleGraph(entry: string): Plugin {
  let server: ViteDevServer
  return {
    name: 'preload-dev-module-graph',
    apply: 'serve',
    configureServer(s) {
      server = s
    },
    async transformIndexHtml() {
      const urls = new Set<string>()
      const visit = async (url: string): Promise<void> => {
        if (urls.has(url)) return
        urls.add(url)
        await server.transformRequest(url)
        const mod = await server.moduleGraph.getModuleByUrl(url)
        await Promise.all(
          [...(mod?.importedModules ?? [])].map((m) => visit(m.url))
        )
      }
      try {
        await Promise.all(['/@vite/client', entry].map(visit))
      } catch {
        return // let the browser load the page normally and show the error
      }
      return [...urls].map((url) => {
        // match the URLs the import rewriter puts in the served modules:
        // virtual ids go under /@id/, and updated modules carry ?t= stamps
        const t = server.moduleGraph.urlToModuleMap.get(url)?.lastHMRTimestamp
        let href = url.startsWith('\0') ? `/@id/__x00__${url.slice(1)}` : url
        if (t) href += `${href.includes('?') ? '&' : '?'}t=${t}`
        return {
          tag: 'link',
          attrs: { rel: 'modulepreload', href },
          injectTo: 'head' as const,
        }
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), preloadDevModuleGraph('/src/main.tsx')]
})
