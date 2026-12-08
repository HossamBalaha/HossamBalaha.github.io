// Safe rich-text rendering for the shared CV data.
//
// Some data fields carry small amounts of inline HTML from the classic view
// (for example a project description with a PyPI link, or the scholar
// rankings intro with <strong> emphasis). Rendering those strings as raw
// React text would show literal markup, and dangerouslySetInnerHTML would
// execute anything the data ever carries. This module parses a strict
// whitelist of tags — <a href>, <strong>/<b>, <em>/<i>, <br>, <sup>, <sub> —
// into React elements and decodes the common HTML entities, so the classic's
// inline formatting renders without ever evaluating scripts.

// Decode the handful of entities that appear in the data files.
export function DecodeEntities(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

// The tags allowed in rich data text. Everything else is escaped away.
const AllowedTags = new Set(["a", "strong", "b", "em", "i", "br", "sup", "sub"]);

// Parse a tag token: returns { Tag, Attributes } or null when unparsable.
function ParseTag(token) {
  const match = /^<\s*(\/?)\s*([a-z0-9]+)([^>]*)>$/i.exec(token);
  if (!match) {
    return null;
  }
  return {
    Attributes: match[3] || "",
    Closing: !!match[1],
    Tag: match[2].toLowerCase(),
  };
}

// Extract the href from a tag's attribute string (http/https only).
function ParseHref(attributes) {
  const match = /href\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attributes);
  if (!match) {
    return "";
  }
  const href = match[2] || match[3] || match[4] || "";
  return /^https?:\/\//i.test(href) ? href : "";
}

// Split a rich string into text, tag-open, and tag-close tokens.
function Tokenize(text) {
  const tokens = [];
  const pattern = /<[^>]+>/g;
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ Text: text.slice(lastIndex, match.index) });
    }
    tokens.push({ Tag: match[0] });
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push({ Text: text.slice(lastIndex) });
  }
  return tokens;
}

// Render a rich data string into React elements. The Keyer is a mutable
// counter holder so every generated element gets a stable unique key.
export function RenderRichText(Text, Keyer) {
  const tokens = Tokenize(String(Text || ""));
  const keys = Keyer || { Next: 0 };
  const roots = [];
  // The open formatting elements with their buffered children.
  const stack = [{ Attributes: "", Children: [], Tag: "root" }];

  const Push = (node) => {
    stack[stack.length - 1].Children.push(node);
  };

  for (const token of tokens) {
    if (token.Text !== undefined) {
      Push(DecodeEntities(token.Text));
      continue;
    }
    const parsed = ParseTag(token.Tag);
    if (!parsed) {
      // Unparsable markup: show it as literal text (never drop content).
      Push(token.Tag);
      continue;
    }
    if (parsed.Tag === "br") {
      if (!parsed.Closing) {
        Push(<br key={"br" + keys.Next++}/>);
      }
      continue;
    }
    if (!AllowedTags.has(parsed.Tag)) {
      // Unknown tag: strip the markup, keep nothing.
      continue;
    }
    if (!parsed.Closing) {
      stack.push({
        Attributes: parsed.Attributes,
        Children: [],
        Tag: parsed.Tag,
      });
      continue;
    }
    // A closing tag pops the nearest matching open tag; unmatched closers
    // are ignored so malformed data cannot crash the page.
    if (stack.length > 1) {
      let depth = -1;
      for (let i = stack.length - 1; i >= 1; i -= 1) {
        if (stack[i].Tag === parsed.Tag) {
          depth = i;
          break;
        }
      }
      if (depth === -1) {
        continue;
      }
      while (stack.length > depth) {
        const node = stack.pop();
        const element = BuildElement(node, keys);
        Push(element);
      }
    }
  }
  // Close any still-open tags so their content is never lost.
  while (stack.length > 1) {
    const node = stack.pop();
    Push(BuildElement(node, keys));
  }
  roots.push(...stack[0].Children);
  // A single string child can render bare; otherwise return a fragment.
  if (roots.length === 1 && typeof roots[0] === "string") {
    return roots[0];
  }
  return roots.map((child, index) => (
    typeof child === "string"
      ? <span key={"t" + index + "-" + keys.Next++}>{child}</span>
      : child
  ));
}

// Build the React element for one formatting node.
function BuildElement(node, keys) {
  const key = node.Tag + keys.Next++;
  const children = node.Children.map((child, index) => (
    typeof child === "string"
      ? <span key={index}>{child}</span>
      : child
  ));
  if (node.Tag === "a") {
    const href = ParseHref(node.Attributes);
    if (!href) {
      return <span key={key}>{children}</span>;
    }
    return (
      <a
          href={href}
          key={key}
          rel="noopener noreferrer"
          target="_blank"
      >{children}</a>
    );
  }
  if (node.Tag === "strong" || node.Tag === "b") {
    return <strong key={key}>{children}</strong>;
  }
  if (node.Tag === "em" || node.Tag === "i") {
    return <em key={key}>{children}</em>;
  }
  if (node.Tag === "sup") {
    return <sup key={key}>{children}</sup>;
  }
  if (node.Tag === "sub") {
    return <sub key={key}>{children}</sub>;
  }
  return <span key={key}>{children}</span>;
}

// A small React wrapper component for one rich string.
export default function RichText({ Text }) {
  const content = RenderRichText(Text);
  if (typeof content === "string") {
    return <>{content}</>;
  }
  return <>{content}</>;
}
