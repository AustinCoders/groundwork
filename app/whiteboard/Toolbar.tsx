import type { RefObject } from "react";
import { EXTRA_SHAPES, type El, type ExtraShape, type Tool } from "@/lib/whiteboard/model";
import type { Template } from "@/lib/whiteboard/templates";
import { SHAPE_NAMES, TOOL_GROUPS, type ToolDef } from "@/lib/whiteboard/tools";
import { Icon, type IconName } from "./icons";
import { LibraryMenu } from "./LibraryMenu";
import { TemplatesMenu } from "./TemplatesMenu";
import styles from "./whiteboard.module.css";

export interface ToolbarProps {
  tool: Tool;
  setTool: (tool: Tool) => void;
  extraShape: ExtraShape;
  shapesOpen: boolean;
  toggleShapes: () => void;
  pickExtraShape: (s: ExtraShape) => void;
  shapesRef: RefObject<HTMLDivElement | null>;
  fileRef: RefObject<HTMLInputElement | null>;
  onImage: (file: File) => void;
  selection: El[];
  onLibrary: (build: () => El[]) => void;
  onTemplate: (t: Template) => void;
  fullscreen: boolean;
  toggleFullscreen: () => void;
  openHelp: () => void;
}

function ToolButton({ def, tool, setTool }: { def: ToolDef; tool: Tool; setTool: (tool: Tool) => void }) {
  return (
    <button
      type="button"
      className={styles.tool}
      aria-pressed={tool === def.tool}
      aria-label={`${def.label} (${def.key})`}
      data-tip={`${def.label} — ${def.key}`}
      onClick={() => setTool(def.tool)}
    >
      <Icon name={def.tool as IconName} />
      <span className={styles.toolKey} aria-hidden="true">
        {def.key}
      </span>
    </button>
  );
}

function ShapesMenu({ tool, extraShape, shapesOpen, toggleShapes, pickExtraShape, shapesRef }: ToolbarProps) {
  return (
    <div className={styles.popWrap} ref={shapesRef}>
      <button
        type="button"
        className={styles.tool}
        aria-pressed={(EXTRA_SHAPES as Tool[]).includes(tool)}
        aria-label={`More shapes: ${SHAPE_NAMES[extraShape]} (S)`}
        aria-expanded={shapesOpen}
        aria-haspopup="menu"
        data-tip="More shapes — S"
        onClick={toggleShapes}
      >
        <Icon name={extraShape} />
        <span className={styles.toolMore} aria-hidden="true" />
        <span className={styles.toolKey} aria-hidden="true">
          S
        </span>
      </button>
      {shapesOpen && (
        <div className={styles.shapesPop} role="menu" aria-label="More shapes">
          {EXTRA_SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              role="menuitemradio"
              aria-checked={tool === s}
              className={styles.tool}
              aria-label={SHAPE_NAMES[s]}
              data-tip={SHAPE_NAMES[s]}
              onClick={() => pickExtraShape(s)}
            >
              <Icon name={s} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ImageInput({ fileRef, onImage }: Pick<ToolbarProps, "fileRef" | "onImage">) {
  return (
    <label className={styles.tool} data-tip="Insert an image — I" aria-label="Insert an image (I)">
      <Icon name="image" />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImage(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export function Toolbar(props: ToolbarProps) {
  const { tool, setTool } = props;
  return (
    <div className={`${styles.island} ${styles.dock}`} role="toolbar" aria-label="Drawing tools">
      {TOOL_GROUPS.map((group, gi) => (
        <div key={gi} className={styles.toolGroup}>
          {group.map((def) => (
            <ToolButton key={def.tool} def={def} tool={tool} setTool={setTool} />
          ))}
          {gi === 2 && <ShapesMenu {...props} />}
          {gi === 3 && <ImageInput fileRef={props.fileRef} onImage={props.onImage} />}
        </div>
      ))}
      <div className={styles.toolGroup}>
        <LibraryMenu selection={props.selection} onPick={props.onLibrary} />
        <TemplatesMenu onPick={props.onTemplate} />
        <button
          type="button"
          className={`${styles.tool} ${styles.hideSmall}`}
          aria-label="Full screen (F)"
          aria-pressed={props.fullscreen}
          data-tip="Full screen — F"
          onClick={props.toggleFullscreen}
        >
          <Icon name="fullscreen" />
        </button>
        <button
          type="button"
          className={styles.tool}
          aria-label="Keyboard shortcuts (?)"
          data-tip="Shortcuts — ?"
          onClick={props.openHelp}
        >
          <Icon name="help" />
        </button>
      </div>
    </div>
  );
}
