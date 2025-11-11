 #  Scientific Calculator (Beautiful UI)

 A responsive, animated scientific calculator built with plain HTML/CSS/JavaScript. Designed to be visually distinct and developer-polished while staying lightweight and dependency-free.

 ## Highlights
 - Modern glassy / neumorphic design with gradients and per-button color identities.
 - At least 12 scientific functions (sin, cos, tan, asin, acos, atan, ln, log, sqrt, exp, fact, pow) with DEG/RAD support.
 - Memory (M+, M-, MR, MC), local history (last 10 results), and Back behavior that recovers older results one-by-one.
 - Theme toggle (dark / light) persisted to localStorage.
 - Keyboard support, copy result, clear history, and friendly, accessible controls.

 ## Files
 - `index.html` — main markup and layout.
 - `styles.css` — consolidated stylesheet with responsive rules and per-button visuals.
 - `script.js` — calculator logic, evaluation helpers, history and memory management.
 - `README.md` — this file.

 ## How to run
 Open `index.html` in any modern browser. No build step required.

 
 ## Usage
 - Click the numeric and operator buttons. Scientific buttons insert function calls (e.g., `sin(`).
 - `ANS` inserts the last computed result.
 - `Back` cycles through stored history items (oldest first) and shows a message when there are no more stored results.
 - `M+`, `M-`, `MR`, `MC` operate on the memory register.
 - `DEG` toggles degree mode for trig functions (button shows active state). Theme toggle switches light/dark and persists choice.

 ## Expression notes
 - Use `^` for exponent (e.g., `2^3` becomes `2**3` for evaluation).
 - `%` is interpreted as divide-by-100 when used from the keypad.
 - The evaluator attempts to be forgiving: if you forget a closing `)`, the calculator will auto-close parentheses before evaluating.

 ## Keyboard shortcuts
 - Numbers and operators are supported via keyboard.
 - Enter to evaluate, Backspace to delete, Escape to clear.
 - `p` inserts `pi`, `!` inserts `fact(`.

 ## Data & persistence
 - History key: `nova_calc_history_v1` — stores up to 10 last numeric results.
 - Memory key: `nova_calc_mem_v1` — stores the memory register value.
 - Theme key: `nova_calc_theme_v1` — stores `'light'` when light theme is active.

 ## Accessibility & UX
 - Buttons have focus-visible outlines for keyboard users.
 - Touch targets are kept >=48px for mobile usability.
 - History items are clickable and wrap long numbers to prevent overflow.

 ## Customization
 - Colors, gradients and sizes are controlled via CSS variables at the top of `styles.css` — tweak `--primary-1`, `--primary-2`, `--sci-1` etc.
 - To change button shapes, edit `--btn-radius` and `--btn-size`.

 
 ---
 Delevoped by [Mahyudeen Shahid](https://mahyudeen.me/)
