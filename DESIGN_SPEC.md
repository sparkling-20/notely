# Noto Design Specification

## Page-by-Page Breakdown

### 1. Login Page
**Screenshot Elements:**
- Logo "noto." (top-left)
- "WELCOME BACK" label
- "Log In to Noto" heading (Noto in red)
- "Access your notes and stay organised." subheading
- Email input with envelope icon
- Password input with lock icon and show/hide toggle
- "Remember me" checkbox
- "Forgot password?" link (blue)
- Large blue "Log In" button
- Separator with "or"
- "Don't have an account? Create an Account" (red link)
- "Your thoughts. Safe with you." tagline (blue italic)
- Blue curved background (top-right)
- Red curved background (bottom-left)
- Blue footer with copyright

**Implementation:**
✅ All elements implemented
✅ Curved backgrounds using CSS pseudo-elements
✅ Emoji icons (📧 for email, 🔒 for password)
✅ Exact color matching
✅ Large rounded inputs (70px height, 40px border-radius)

---

### 2. Signup Page
**Screenshot Elements:**
- Logo "noto." (top-left)
- "WELCOME TO NOTO" label
- "Create Your Account" heading (Account in red)
- "Join Noto and start organizing your thoughts today." subheading
- Full Name input with person icon
- Email input with envelope icon
- Password input with lock icon and show/hide toggle
- Confirm Password input with lock icon and show/hide toggle
- Large blue "Create Account" button
- "Already have an account? Log In" (red link)
- Separator with "or"
- "Your thoughts. Safe with you." tagline
- Curved backgrounds
- Blue footer

**Implementation:**
✅ All elements implemented
✅ 4 input fields with appropriate icons (👤, 📧, 🔒, 🔒)
✅ Password toggle on both password fields
✅ Matching design to login page

---

### 3. Editor/Create Note Page
**Screenshot Elements:**
- Logo "noto." (top-left)
- "← Back to Dashboard" link
- Success toast: "Note Saved Successfully! Your note has been saved." (green)
- "YOUR IDEAS MATTER" label
- "Create a New Note" heading (New Note in red)
- "Capture your thoughts and keep everything organised." subheading
- Illustration (notebook with pencil) on the right side
- Form fields:
  - 📝 Note Title
  - 📂 Category (placeholder: "e.g. Personal, Technology, Education")
  - 🏷️ Tags (placeholder: "Enter tags separated by commas")
  - ✏️ Your Note (large textarea)
- Blue "Cancel" button (outlined)
- Red "Save Note" button (filled)
- Footer with tagline

**Implementation:**
✅ All form elements implemented
✅ Success toast at the top of page
✅ Emoji icons for each field
✅ Large textarea for content
✅ Action buttons (Cancel + Save Note)
✅ Note: Illustration not added (can be done with CSS or image)

---

### 4. Landing/Get Started Page
**Screenshot Elements:**
- Logo "noto." (top-left)
- "Get Started" button (top-right, red)
- Badge: "WELCOME TO NOTO" (light blue background)
- Large heading: "Your thoughts. One organised space."
  - "One" in red
  - "organised" in blue
- Description: "Capture your ideas, manage your notes and keep everything that matters in one place."
- Large blue "Get Started" button with arrow (→)
- "Simple. Organised. Made for you." footer text
- Illustration (note with checkmark) on the right
- Curved backgrounds
- Blue footer

**Implementation:**
✅ All text elements implemented
✅ Badge component
✅ Color-coded heading words
✅ Get Started button with arrow
✅ Curved backgrounds
✅ Note: Illustration not added

---

### 5. Dashboard Page
**Screenshot Elements:**
- Logo "noto." (top-left)
- Hamburger menu (top-right, 3 horizontal lines)
- Success toast: "Note Created Successfully! Your note has been saved." (green, top-center)
- Sidebar menu (when opened):
  - 📊 Dashboard
  - 📝 All Notes
  - ➕ Create New Note
  - 🕐 Recent Notes
  - 📂 Categories
  - 👤 My Account
  - ⚙️ Settings
  - 🚪 Log Out (red)
- Welcome section:
  - "WELCOME TO NOTO" label
  - "Welcome back!" heading (back in red)
  - "Here's an overview of your notes."
  - "+ New Note" button (red)
  - Notebook illustration (right side)
- 3 Summary cards:
  1. Total Notes: 0 (blue icon)
  2. Recent Notes: 0 (red icon)
  3. Categories: 0 (blue icon)
- Your Notes section:
  - Red vertical line beside heading
  - "Your Notes" heading
  - "View and manage your saved notes."
  - Search box (right side)
- Empty state:
  - 📄 Document icon
  - "No notes yet!"
  - "Create your first note to get started."
  - "+ Create Your First Note" button (red)
- Footer with tagline

**Implementation:**
✅ All elements implemented
✅ Hamburger menu with slide-out navigation
✅ Success toast at top
✅ Welcome section with emoji illustration
✅ 3 summary cards with emoji icons
✅ Notes section with red vertical line
✅ Empty state with emoji icon
✅ Search functionality
✅ Footer

---

## Design System

### Colors
```css
/* Primary Colors */
--primary-blue: #0d47a1;
--primary-red: #e31e24;

/* Backgrounds */
--bg-white: #ffffff;
--bg-light: #f5f7fb;
--bg-blue-light: #e3f2fd;

/* Text Colors */
--text-dark: #1a1d2e;
--text-medium: #5a5f7a;
--text-light: #9199b0;

/* Borders */
--border-light: #d8dce6;
--border-lighter: #e8ecf2;

/* Success */
--success-green: #4caf50;
```

### Typography
```css
/* Logo */
font-size: 48px;
font-weight: 900;
letter-spacing: -2px;

/* Page Headings (H1) */
font-size: 48-72px;
font-weight: 900;
letter-spacing: -2px to -3px;
line-height: 1.1;

/* Section Headings (H2) */
font-size: 32px;
font-weight: 900;

/* Body Text */
font-size: 16-20px;
line-height: 1.6;

/* Labels */
font-size: 14-18px;
font-weight: 700;
letter-spacing: 1px;
text-transform: uppercase;
```

### Spacing
```css
/* Input Heights */
--input-height: 70px; /* Auth pages */
--input-height-editor: 52px; /* Editor page */

/* Border Radius */
--radius-pill: 40px; /* Auth inputs */
--radius-large: 16px; /* Cards */
--radius-medium: 10-12px; /* Buttons, inputs */
--radius-small: 8px; /* Small elements */

/* Padding */
--page-padding: 60px; /* Desktop */
--page-padding-mobile: 24px; /* Mobile */

/* Gap */
--gap-small: 8px;
--gap-medium: 16-24px;
--gap-large: 32px;
```

### Components

#### Buttons
```css
/* Primary Button */
height: 70px;
padding: 0 32px;
background: #0d47a1;
color: white;
border-radius: 40px;
font-size: 20px;
font-weight: 700;

/* Secondary Button (Red) */
background: #e31e24;

/* Outlined Button */
background: transparent;
color: #0d47a1;
border: 2px solid #0d47a1;
```

#### Inputs
```css
/* Auth Page Inputs */
height: 70px;
padding: 0 24px 0 70px;
border: 2px solid #d8dce6;
border-radius: 40px;
font-size: 18px;

/* Editor Page Inputs */
height: 52px;
padding: 0 16px;
border: 2px solid #e8ecf2;
border-radius: 10px;
font-size: 16px;
```

#### Cards
```css
background: white;
border-radius: 16px;
padding: 32-48px;
box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
```

#### Toast Notification
```css
position: fixed;
top: 20px;
background: white;
border: 2px solid #4caf50;
border-radius: 12px;
padding: 16px 24px;
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
```

---

## Icons Used
All icons are emoji-based for simplicity and cross-platform compatibility:

- 📧 Email
- 🔒 Lock/Password
- 👤 User/Person
- 👁️ Eye (show password)
- 📝 Note/Document
- 📂 Folder/Category
- 🏷️ Tag
- ✏️ Pencil/Edit
- 📊 Dashboard/Stats
- ➕ Plus/Add
- 🕐 Clock/Recent
- 📌 Pin
- ⭐ Star/Favorite
- 📦 Archive
- 📈 Statistics
- ⚙️ Settings
- 🚪 Door/Logout
- 📄 Empty document
- ✓ Checkmark
- ❤️ Heart
- 🔍 Search

---

## Responsive Breakpoints

### Desktop (default)
- Min-width: 769px
- Full-width layouts
- Side-by-side grids
- Large fonts and spacing

### Mobile (max-width: 768px)
- Stacked layouts
- Smaller fonts
- Reduced padding
- Full-width cards
- Collapsible menus

---

## Animation & Transitions
```css
/* Standard transition */
transition: all 0.3s ease;

/* Hover effects */
- Scale up slightly: transform: translateY(-2px);
- Add shadow: box-shadow: 0 8px 24px rgba(...);
- Darken color: background: [darker shade];

/* Menu slide-in */
transform: translateX(100%); /* hidden */
transform: translateX(0); /* visible */
```
