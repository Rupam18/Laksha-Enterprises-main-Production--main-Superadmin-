# Logo Placement Guide

Place your logo files in this directory (`frontend/public/images/`) with the following names:

## Required Logo Files

### 1. Square Logo (for Login Page)
- **File name**: `logo-square.png`
- **Usage**: Login page main logo
- **Recommended size**: 200x200px or 300x300px
- **Format**: PNG with transparent background
- **Description**: This should be your square/round logo that works well in a circular container

### 2. Horizontal Logo (for Dashboard & Sidebar)
- **File name**: `logo-horizontal.png`
- **Usage**: Dashboard header and expanded sidebar
- **Recommended size**: 200x80px or 300x120px
- **Format**: PNG with transparent background
- **Description**: This should be your full horizontal logo with text

### 3. Icon Logo (for Header & Collapsed Sidebar)
- **File name**: `logo-icon.png`
- **Usage**: Mobile header and collapsed sidebar
- **Recommended size**: 64x64px or 128x128px
- **Format**: PNG with transparent background
- **Description**: This should be just the icon part of your logo (the farm scene without text)

## File Structure
```
frontend/public/images/
├── logo-square.png      # Square logo for login
├── logo-horizontal.png  # Horizontal logo for dashboard/sidebar
├── logo-icon.png        # Icon only for header/collapsed sidebar
└── README.md           # This file
```

## How It Works

The Logo component will automatically:
- Use the square logo on the login page
- Use the horizontal logo on the dashboard and expanded sidebar
- Use the icon logo in the header and collapsed sidebar
- Scale appropriately for different screen sizes
- Maintain aspect ratio with `object-contain`

## Modern Styling Features

- **Gradient backgrounds** for logo containers
- **Rounded corners** and **shadows** for depth
- **Hover effects** with smooth transitions
- **Responsive sizing** for different contexts
- **Clean, minimal design** that focuses on your branding

## Notes

- All logos should have transparent backgrounds
- Use high-resolution images for crisp display on all devices
- The component will handle scaling and positioning automatically
- No text is displayed alongside logos as the branding is included in the images
