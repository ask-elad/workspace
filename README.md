# WorkForce

A fully functional ReactJS application built as per the assignment requirements.
The app allows users to authenticate, view employee data from a REST API, explore details, capture photos, and visualize data using charts and maps.

Live Demo link: 
https://workspace-app-blue.vercel.app
- Username: testuser  
- Password: Test123
- Video Walkthrough : --uploading--

## Features added

### Requested Features
#### 1. Login Page
The application begins with a login page.
Accepts the username and password.
Checks for predefined credentials,
Uses localStorage to manage sessions.
Redirects to the Employee List page after a successful login
Prevents unauthorized routes from being accessed using Protected Routes

#### 2. Employee List Page

##### Core Functionality

Retrieves employee information from the given REST API, Lists employees in a simple and paginated table format. Clicking on a row takes you to the Details page,Handles loading states nicely,
Shows record count and pagination details

##### Search & Filtering

  - Searches by name, city, or department
  - Debounced search (for better performance)
  - Column hiding and showing
  - Dynamic sorting functionality
  - Additional Enhancements
  - CSV Export button
  - Dark/Light mode switcher

##### Summary analytics cards at the top:

- Total number of employees
- Average salary
- Highest paid employee
- Top city
- Top department

##### Recently viewed employees section -These are additional enhancements that make the UX better.

#### 3. Employee Details Page

Clicking on an employee will open a profile page.

This page:
- Shows all employee details.
- Arranges fields neatly into categories
- Provides information on salary and department
- Tracks and updates recently viewed employees
- Has a Capture Photo button
- This ensures a clean UI and a well-organized presentation of data.

#### 4. Photo Capture & Result Page

The application also incorporates the browser’s MediaDevices API.
When the user clicks on Capture Photo:
The device camera is accessed
The user is able to take a photo
The app navigates to the Photo Result page
The photo taken is displayed
Download option for the photo

#### 5. Department-wise Graph

This feature visualizes:

- Employee distribution by department
- Department size comparison
- Helps understand workforce structure

#### 6. Salary Bar Chart - From the List Page, users can navigate to a Salary Chart view, Uses Recharts for visualization.

#### 7. Map View -Uses React Leaflet

```
src/
  components/     Reusable UI components
  pages/          Route-level screens
  hooks/          Custom React hooks
  services/       API abstraction layer
  routes/         Authentication & route protection
  utils/          Helper functions
```

## ScreenShots:
<img width="1920" height="1070" alt="image" src="https://github.com/user-attachments/assets/bc40ac70-4aee-4a4e-b2e5-bc1367e53f3c" />
<img width="1915" height="1068" alt="image" src="https://github.com/user-attachments/assets/284a550e-5625-44cc-8aa7-3e64399730fd" />
<img width="1920" height="1062" alt="image" src="https://github.com/user-attachments/assets/dbb1ca6b-9c97-49ee-a91c-50e791034022" />
<img width="1920" height="904" alt="image" src="https://github.com/user-attachments/assets/8c40400d-9f5d-4f31-97f4-5946270dfe58" />
<img width="1906" height="855" alt="image" src="https://github.com/user-attachments/assets/8382165b-b7f2-4456-9661-11e007a07835" />
<img width="1919" height="898" alt="image" src="https://github.com/user-attachments/assets/68ff9585-00d7-47c6-8c64-d094f6398813" />

