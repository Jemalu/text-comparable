import { FaExchangeAlt, FaFilePdf } from "react-icons/fa";
import { MdOutlineCompareArrows, MdHistory } from "react-icons/md";
import { IoSettingsOutline } from "react-icons/io5";
import { BsMic } from "react-icons/bs";
import { useMemo, useState } from "react";
import DiffMatchPatch from "diff-match-patch";
import "./styles.css";

const dmp = new DiffMatchPatch();

function countOps(diffs) {
  let deletions = 0;
  let insertions = 0;
  for (const [op, text] of diffs) {
    if (!text) continue;
    if (op === -1) deletions += text.length;
    if (op === 1) insertions += text.length;
  }
  return { deletions, insertions };
}

function VisualDiff({ diffs }) {
  return (
    <div className="visualDiff">
      {diffs.map(([op, text], idx) => {
        if (!text) return null;
        if (op === 0) return <span key={idx}>{text}</span>;
        if (op === -1)
          return (
            <span key={idx} className="del">
              {text}
            </span>
          );
        return (
          <span key={idx} className="ins">
            {text}
          </span>
        );
      })}
    </div>
  );
}

export default function App() {
  const [teacher, setTeacher] = useState(
    "bugun hava gunesli ve guzel"
  );
  const [student, setStudent] = useState(
    "bugun hava yagmurlu ve guzel"
  );
  const [result, setResult] = useState(null);

  const onCompare = () => {
    const t0 = performance.now();
    const diffs = dmp.diff_main(teacher, student);
    dmp.diff_cleanupSemantic(diffs);

    const { deletions, insertions } = countOps(diffs);
    const ms = performance.now() - t0;

    setResult({ diffs, deletions, insertions, ms });
  };

  const computed = useMemo(() => result, [result]);

  return (
    <div className="shell">
      {/* Sidebar (UI only) */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brandLogo">🦉</div>
          <div className="brandName">ENAGRAM</div>
        </div>

        <nav className="nav">
          <button className="navItem">
            <MdOutlineCompareArrows className="icon" />
            მართლწერა
          </button>

          <button className="navItem active">
            <FaExchangeAlt className="icon" />
            ტექსტის შედარება
          </button>

          <button className="navItem">
            <BsMic className="icon" />
            ხმა → ტექსტი
          </button>

          <button className="navItem">
            <MdHistory className="icon" />
            ისტორია
          </button>

          <button className="navItem">
            <IoSettingsOutline className="icon" />
            პარამეტრები
          </button>

          <button className="navItem">
            <FaFilePdf className="icon" />
            PDF კონვერტაცია
          </button>
        </nav>

        <div className="userBar">
          <div className="userDot">J</div>
          <div className="userName">jemal</div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        {/* Top row */}
        <header className="topRow">
          <div className="leftTop">
            <select className="select">
              <option>ქართული</option>
              <option>English</option>
            </select>

            <label className="check">
              <input type="checkbox" />
              ფორმატის შენარჩუნება
            </label>
          </div>

          <button className="ghostBtn">
            <span className="plus">＋</span> ახალი ტექსტი
          </button>
        </header>

        {/* Editor row */}
        <section className="editorRow">
          <div className="panel">
            <textarea
              className="ta"
              value={teacher}
              onChange={(e) => setTeacher(e.target.value)}
              placeholder="Teacher text..."
            />
          </div>

          <div className="swap">↔</div>

          <div className="panel">
            <textarea
              className="ta"
              value={student}
              onChange={(e) => setStudent(e.target.value)}
              placeholder="Student text..."
            />
          </div>
        </section>

        <div className="centerBtnRow">
          <button className="primary" onClick={onCompare}>
            შედარება
          </button>
        </div>

        {/* Result (B option) */}
        <section className="resultWrap">
          <div className="resultHeader">
            <div className="resultTitle">შედარების შედეგი</div>

            {computed ? (
              <div className="badges">
                <span className="badge">
                  ⏱ {computed.ms.toFixed(2)} ms
                </span>
                <span className="badge delBadge">
                  წაშლა: {computed.deletions}
                </span>
                <span className="badge insBadge">
                  დამატება: {computed.insertions}
                </span>
              </div>
            ) : (
              <div className="badges">
                <span className="badge">Compare-ზე დააჭირე</span>
              </div>
            )}
          </div>

          <div className="resultGrid">
            <div className="resultCard">
              <div className="cardHead">Visual Diff</div>
              <div className="cardBody">
                {computed ? (
                  <>
                    <div className="legend">
                      <span className="lg">
                        <span className="chip delChip" /> Deleted
                      </span>
                      <span className="lg">
                        <span className="chip insChip" /> Inserted
                      </span>
                    </div>
                    <VisualDiff diffs={computed.diffs} />
                  </>
                ) : (
                  <div className="empty">No result yet</div>
                )}
              </div>
            </div>

            <div className="resultCard">
              <div className="cardHead">Deletions</div>
              <div className="cardBody">
                {computed ? (
                  <VisualDiff diffs={computed.diffs.filter(([op]) => op !== 1)} />
                ) : (
                  <div className="empty">No result yet</div>
                )}
              </div>
            </div>

            <div className="resultCard">
              <div className="cardHead">Insertions</div>
              <div className="cardBody">
                {computed ? (
                  <VisualDiff diffs={computed.diffs.filter(([op]) => op !== -1)} />
                ) : (
                  <div className="empty">No result yet</div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}