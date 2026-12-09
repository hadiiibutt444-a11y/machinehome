<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the website's visual system in semantic global CSS tokens and shared site components, so catalog and content pages remain consistent without changing data or business logic.
- Render the trusted customer showcase as a browser-safe presentation component; it must not change existing content management or database behavior.
- Use bundled equipment photography only as presentation fallbacks; uploaded media and managed content must continue to take precedence.
- Keep public industrial photo banners in one shared accessible component so imagery, overlays, and calls to action stay visually consistent.
- Serve private-bucket media publicly only after confirming its path is referenced by website content; keep direct reads owner- or admin-scoped.
