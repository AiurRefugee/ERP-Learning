# Adapted from HKUDS/DeepTutor v1.7.7, Apache-2.0. Extracted pure render functions and changed model import.
from .models import ConceptGraph

def _safe_id(node_id: str, used: set[str]) -> str:
    cleaned = "".join(ch if ch.isalnum() else "_" for ch in (node_id or "n"))
    cleaned = cleaned.strip("_") or "n"
    candidate = cleaned[:32]
    suffix = 1
    while candidate in used:
        suffix += 1
        candidate = f"{cleaned[:30]}_{suffix}"
    used.add(candidate)
    return candidate


def _escape_label(text: str) -> str:
    """Return a complete, single-line Mermaid-safe label."""
    cleaned = " ".join((text or "").split())
    cleaned = cleaned.replace('"', "'")
    return cleaned or "concept"


def render_mermaid(graph: ConceptGraph) -> str:
    """Render a ``ConceptGraph`` as a Mermaid ``graph TD`` source.

    When nodes carry ``chapter_id`` (chapter-level mind map produced by
    ``_build_chapter_map``), each node is rendered with a chapter number
    prefix. Labels stay complete; the frontend provides a scrollable viewport
    for diagrams wider or taller than the available card.
    The virtual book-title root (no ``chapter_id``) gets a stadium shape
    ``(["..."])`` to stand out visually.
    """
    if not graph.nodes:
        return 'graph TD\n  empty["(no concepts yet)"]'

    chapter_mode = any(n.chapter_id for n in graph.nodes)

    used: set[str] = set()
    id_map: dict[str, str] = {}
    lines = ["graph TD"]
    chapter_seq = 0
    for node in graph.nodes:
        sid = _safe_id(node.id or node.label, used)
        id_map[node.id] = sid

        if chapter_mode and node.chapter_id:
            chapter_seq += 1
            num = str(chapter_seq).zfill(2)
            label = _escape_label(node.label)
            lines.append(f'  {sid}["{num} · {label}"]')
        elif chapter_mode and not node.chapter_id:
            label = _escape_label(node.label)
            lines.append(f'  {sid}(["{label}"])')
        else:
            lines.append(f'  {sid}["{_escape_label(node.label)}"]')

    arrow_for = {"depends_on": "-->", "extends": "==>", "related": "-.->"}
    for edge in graph.edges:
        if edge.src not in id_map or edge.dst not in id_map:
            continue
        arrow = arrow_for.get(edge.relation, "-->")
        lines.append(f"  {id_map[edge.src]} {arrow} {id_map[edge.dst]}")

    return "\n".join(lines)



