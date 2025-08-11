# Clinic Dashboard 2.1 - Frontend Setup Guide

## 1️ Clone the Repository

```bash
# Clone the repo
git clone https://github.com/WelldoneHealth/clinic-dashboard-2.1
cd clinic-dashboard-2.1
````

---
## 2️ Install NVM & Node.js

We use **NVM** (Node Version Manager) to ensure you are on the correct Node.js version as defined in the `.nvmrc` file.

### **Windows**

1. Download & install **nvm-windows** from:  
    [https://github.com/coreybutler/nvm-windows/releases](https://github.com/coreybutler/nvm-windows/releases)
    
2. After installation, restart your terminal.
    
3. Run:
    ```bash
   nvm install
   nvm use
   ```
    
    This will pick the Node.js version from `.nvmrc`.
---
### **MacOS / Linux**

1. Install **nvm**:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
```
    
2. Restart your terminal or run:
```bash
source ~/.bashrc    # for Linux
source ~/.zshrc     # for Mac (zsh)
```
    
3. Install and use Node.js version from `.nvmrc`:
```bash
nvm install
nvm use
```
---
## 3️ Install Node Modules

```bash
npm install
```

---

## 4️ Run the Project

```bash
npm start
```

The app will start at **[http://localhost:3000/](http://localhost:3000/)**

---

## 5️ Login Credentials for Testing

> **Note:** The login credentials are provided by the company for testing purposes only.

- **Login Contact:** `8806010415`
- **Password:** `Rakesh@0011`
---
## 7️⃣ Workflow Diagram

```mermaid
flowchart TD
    A[Pull latest changes from main repo] --> B[Create/Checkout new branch on local]
    B --> C[Make changes & test locally]
    C --> D[Push changes and update your fork]
    D --> E[Deploy forked repo to Vercel]
    E --> F[Send Vercel link to backend developer for CORS]
```
---
## 6️ Fork the Repo & Deploy to Vercel

### Steps:
1. Work on your own branch: (Checkout [[Naming Convention of Branches]])
```bash
   git checkout -b feature/<your-feature-name>
```
    
2. Commit and push your changes to the repo. (Check out [[Commit Message Best Practices]])
	
3. Create a fork from this repo in your account.
	
4. Go to [Vercel](https://vercel.com/) and **Import Project** from your fork.
    
5. Set environment variables (if any) in Vercel's settings.
    
6. Deploy the project.
---
## ⚠️ Important Alert

> After generating the Vercel deployment link, send it to the backend developer so they can add it to CORS configuration.

> Make sure to update your fork with the latest commits so that your work reflects on deployment

> Keep it a habit to update main branch and if there are new commits in main branch then merge them on your branch too, before starting your work

---
✅ You are now ready to start contributing to the frontend!