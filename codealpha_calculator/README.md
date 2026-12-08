# Calc Studio — Calculator

![Calc Studio Banner](assets/banner.svg)

A responsive calculator web application built with semantic HTML5, CSS3, and vanilla JavaScript featuring real-time expression evaluation, full keyboard support, calculation history, and dark/light themes.

## Features

- **Arithmetic Operations**
  - Supports addition (`+`), subtraction (`−`), multiplication (`×`), and division (`÷`)
  - Respects standard operator precedence (`×` and `÷` before `+` and `−`) without using `eval()`
  - Includes sign toggle (`±`), percentage (`%`), decimal input (`.`), and graceful division-by-zero error handling (`Cannot divide by 0`)
- **Display & Real-Time Evaluation**
  - Dual-line display showing the active expression and a real-time `LIVE` result preview as you type
  - Pressing `=` or `Enter` commits the result and records it in history
- **Input & Clearing Controls**
  - `AC` clears the current expression and resets the display to `0`
  - `⌫` removes the last digit, decimal, or operator
  - Consecutive operator presses cleanly replace the previous operator
- **Keyboard Support**
  - `0`–`9` and `.`: Enter numbers and decimals
  - `+`, `-`, `*`, `/`, `%`: Arithmetic operators and percent
  - `Enter` or `=`: Evaluate expression
  - `Backspace`: Delete last character
  - `Escape`, `Delete`, or `c`: All Clear (`AC`)
  - Matching UI buttons animate on physical keystrokes
- **Styling & Extras**
  - **Dark / Light Theme Toggle** (`Light` / `Dark` button in the top bar)
  - **History Panel** storing up to 12 recent calculations (click any item to load its result back into the calculator)
  - Responsive layout with reduced-motion support (`prefers-reduced-motion: reduce`)

## Project Structure

```text
calculator/
├── index.html               # Calculator layout, display screen, history panel, and keypad
├── styles.css               # Dark/light theme variables, responsive styling, and button states
├── script.js                # Tokenizer, precedence evaluator, live preview, history, and keyboard handlers
├── README.md                # Project documentation
└── assets/                  # SVG icons, branding, and preview banner
    ├── banner.svg           # Project README banner
    ├── favicon.svg          # Browser tab icon
    ├── logo.svg             # Header brand emblem
    └── icons/
        ├── backspace.svg    # Backspace button icon
        ├── history.svg      # History toggle icon
        ├── theme-dark.svg   # Dark mode icon
        └── theme-light.svg  # Light mode icon
```

## Getting Started

No build tools or dependencies are required.

1. Open `index.html` directly in any modern web browser.
2. Click the keypad buttons or use your keyboard to calculate in real time.
3. Use the **History** and **Light/Dark** buttons in the top bar to view recent calculations or switch themes.
