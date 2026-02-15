# Whiteboard - Infinite Canvas

A free infinite whiteboard canvas for drawing, sketching, and brainstorming. Your work is saved automatically in your browser.

## Features

- **Infinite Canvas** - Draw, sketch, and create without limits
- **Tools** - Rectangle, Ellipse, Diamond, Arrow, Line, Pencil, Text, Eraser
- **Properties** - Customize stroke color, fill color, stroke width, and opacity
- **Infinite Zoom & Pan** - Scroll to pan, Ctrl+scroll to zoom (like Excalidraw)
- **Auto-Save** - Your work is automatically saved to your browser's localStorage
- **Undo/Redo** - Never lose your changes
- **Export** - Download your whiteboard as PNG

## How to Use

### Drawing Tools
- **Select (V)** - Select and move objects
- **Rectangle (R)** - Draw rectangles
- **Ellipse (E)** - Draw circles and ellipses
- **Diamond (D)** - Draw diamond shapes
- **Arrow (A)** - Draw arrows
- **Line (L)** - Draw straight lines
- **Pencil (P)** - Freehand drawing
- **Text (T)** - Add text
- **Eraser (X)** - Delete objects

### Navigation
- **Scroll** - Pan the canvas
- **Shift + Scroll** - Pan horizontally
- **Ctrl + Scroll** - Zoom in/out
- **Space + Drag** - Pan the canvas

### Other
- **Delete/Backspace** - Delete selected object
- **Ctrl+Z** - Undo
- **Ctrl+Shift+Z** - Redo

## Deployment

### Build for Production
```bash
npm run build
```

The built files will be in the `dist` folder.

### Deploy Anywhere
The `dist` folder can be deployed to any static hosting service:

- **Netlify** - Drag and drop the dist folder
- **Vercel** - Connect your GitHub repo
- **GitHub Pages** - Push to gh-pages branch
- **Cloudflare Pages** - Connect your repo
- **Any web server** - Upload the dist folder contents

### Local Preview
```bash
npm run preview
```

## Tech Stack
- React + TypeScript
- Fabric.js for canvas
- Tailwind CSS
- Vite

## License
MIT
