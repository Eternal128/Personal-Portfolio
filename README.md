# James William Hanzell — Personal Portfolio

A minimal, motion-driven portfolio and blog built with React. It opens on a drawn-box loader, then moves through an Apple-style hero showing recent projects on a laptop, a word-by-word intro, work experience, skills, a pinned project carousel, a blog with interactive posts, testimonials and a contact form. It opens in light mode, with dark mode one click away.

**Live site:** https://jameswilliamhanzell.vercel.app/

<p align="center">
  <img src="docs/screenshots/hero-dark.jpg" alt="Hero: the name, tagline and a laptop showing Vortex (dark mode)" width="100%" />
</p>

## 🖼️ Tour

### Loader
A square outline draws itself around the `JH` monogram while a counter runs from 0 to 100%. When it finishes, the box fills with the page colour and zooms out to fullscreen, handing off into the site.

<img src="docs/screenshots/loader.jpg" alt="Loader: outline drawing around the JH monogram" width="100%" />

### Hero and About
The hero is laid out like an Apple product page: the name, a one-line tagline, a **See projects** button and a **View resume** link to the PDF in `public/`, then a laptop drawn in CSS that grows as you scroll. A segmented control under it switches the laptop's screen between the three newest projects (Vortex, Carver and Coven). Its screenshots are small WebP copies made by `scripts/optimize-hero-images.mjs`. The About section below is pinned while you scroll, and its intro lights up word by word.

<img src="docs/screenshots/about.jpg" alt="About: intro text revealing word by word on scroll" width="100%" />

### Work Experience
Every role is open on the page, so there's nothing to click. The company, logo and dates sit on the left. The job title and results sit on the right, with the key numbers in full ink. A **Full resume** link at the end opens the PDF.

<img src="docs/screenshots/experience.jpg" alt="Work Experience: each role with its company, dates, title and results" width="100%" />

### Technical Skills
A grid of skill cards, each with a proficiency level. Click a skill to see where it was used.

<img src="docs/screenshots/skills-dark.jpg" alt="Technical Skills grid" width="100%" />

### Projects
A pinned, horizontally scrolling carousel of 13 projects with a counter, arrow controls and a clickable project index. Cards link to the GitHub source and live demos. They open a detail view with a problem / approach / outcome case study where one exists.

<img src="docs/screenshots/projects.jpg" alt="Projects: pinned horizontal carousel" width="100%" />

### Blog
The **Thoughts & process.** section shows the latest post large, with the next four beside it, and **See all posts** opens a full-screen blog. Posts are set for reading: about 20px text, around 68 characters a line, and a larger opening paragraph. The bar counts down the minutes left, and each post ends with the next one to read. Posts have their own URLs (`#blog/<post-id>`), and several include interactive pieces:
- a 46-node Jakarta road network where you can run Dijkstra or Kruskal
- a neural network playground
- an easing playground
- a text generator
- a Messi shot map and heatmap

<table>
  <tr>
    <td><img src="docs/screenshots/blog.jpg" alt="Blog section preview cards" /></td>
    <td><img src="docs/screenshots/blog-post.jpg" alt="Interactive Jakarta graph inside a blog post" /></td>
  </tr>
</table>

### Testimonials and Contact
Testimonials sit in a horizontally scrolling row of cards. The contact section has a form that sends email through EmailJS, plus direct email, location and social links.

<img src="docs/screenshots/contact.jpg" alt="Contact form" width="100%" />

### Light and dark mode
The site opens in light mode. The sun/moon button in the navbar switches to dark mode, and that choice is remembered. The starfield shows only in dark mode.

<table>
  <tr>
    <td><img src="docs/screenshots/hero-light.jpg" alt="Hero in light mode" /></td>
    <td><img src="docs/screenshots/skills-light.jpg" alt="Technical Skills in light mode" /></td>
  </tr>
</table>

## ✨ Features

- **Floating pill navbar** with section links, an "Available for work" badge and the theme toggle
- **Smooth scrolling** with Lenis and GSAP ScrollTrigger: pinned sections, scrubbed text reveals and a rocket that flies along a curved path down the page
- **Starfield background** rendered with React Three Fiber (dark mode)
- **Custom cursor** with hover states
- **Synthesized UI sounds** for clicks and navigation, generated with the Web Audio API
- **Performance and accessibility**: the 3D scene and flight path mount only after the loader finishes; code-split bundles, gzip/brotli compression, optimized images, SEO meta tags, keyboard support and a skip-to-content link

## 🛠️ Tech Stack

- **React 18 + Vite**: UI and build tooling
- **GSAP + ScrollTrigger**: scroll-driven animation
- **Lenis**: smooth scrolling
- **Framer Motion**: loader, cursor and blog transitions
- **Three.js / React Three Fiber**: starfield background
- **Tailwind CSS**: styling
- **EmailJS**: contact form delivery
- **react-parallax-tilt**: tilt effect on project cards

## 📦 Getting Started

```bash
git clone https://github.com/Eternal128/Personal-Portfolio.git
cd Personal-Portfolio
npm install --legacy-peer-deps
```

Create a `.env` file in the project root for the contact form:

```env
VITE_APP_EMAILJS_SERVICE_ID=your_service_id
VITE_APP_EMAILJS_TEMPLATE_ID=your_template_id
VITE_APP_EMAILJS_PUBLIC_KEY=your_public_key
```

Then run:

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the dev server              |
| `npm run build`   | Production build into `dist/`     |
| `npm run preview` | Preview the production build      |
| `npm run lint`    | Lint the project with ESLint      |

## 📁 Project Structure

```
src/
├── assets/              # Images, icons, hero, loader and blog images
├── components/
│   ├── blog/            # Interactive blog widgets
│   ├── canvas/          # Three.js starfield
│   ├── Loader.jsx
│   ├── Navbar.jsx
│   ├── Hero.jsx
│   ├── About.jsx
│   ├── Experience.jsx
│   ├── Tech.jsx
│   ├── Works.jsx
│   ├── BlogSection.jsx
│   ├── Blog.jsx
│   ├── Feedbacks.jsx    # Testimonials
│   ├── End.jsx          # Contact form and footer
│   ├── FlightPath.jsx
│   └── CustomCursor.jsx
├── constants/           # Site content and blog posts
├── context/             # Theme, sound and Lenis providers
├── hooks/
├── utils/
├── App.jsx
└── main.jsx
docs/screenshots/        # Images used in this README
scripts/
├── optimize-hero-images.mjs     # Small WebP screenshots for the hero
└── optimize-loader-images.mjs
```

Site content (experience, projects, tech, testimonials) lives in `src/constants/index.js`, and blog posts in `src/constants/posts.js`.

## 🚀 Deployment

Deployed on Vercel. Add the EmailJS variables above to the project's environment variables.

## 📄 License

Licensed under the GNU GPL v3. See [LICENSE](LICENSE).

## 📧 Contact

**James William Hanzell**
- Email: james.hanzell@mail.utoronto.ca
- LinkedIn: [james-william-hanzell](https://www.linkedin.com/in/james-william-hanzell/)
- GitHub: [@Eternal128](https://github.com/Eternal128)
