<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (Musée 2046)

- Museum content is static: `src/data/expositions.json`, read only through `src/data/museum.ts` (typed, sorted, image URLs resolved). Why: one source of truth for pages, 3D scenes and head tags.
- Illustrations are Lovable assets (`src/assets/achievements/<achievement id>.webp.asset.json`), mapped by id in `museum.ts`; an achievement without one shows the room-coloured fallback. Why: keeps binaries out of the repo.
- three.js / R3F / drei code lives in `src/three/` and is only reached through `React.lazy` (`MuseumShell`, `TimePassage`); SSR-reachable modules must not import it statically (shared constants go in `src/three/journey.ts`). Why: the server renders the HTML "simple mode" and must never load WebGL code.
- The server (and the first client render) always renders simple mode; accessibility preferences are read in an effect (`use-accessibility-prefs.ts`) and a loading overlay covers the switch. Why: avoids hydration mismatches and keeps all content crawlable.
- Content rendered inside drei `<Html>` runs in a separate React root: no router or museum context there, pass callbacks and plain props.
- The status filter lives in the `statut` search param on `/` and `/salle/$id` (`validateStatusSearch`); links between hall and rooms carry it.
- Visual styles are the imported plain-CSS classes in `src/museum.css` (imported by `src/styles.css`); UI copy is French.
