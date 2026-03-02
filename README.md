# 🔄 Bulk Update Project Custom Status from Task Status

> **Zoho Projects · Deluge Script · Automation**  
> By [Rafiullah Nikzad](https://rafiullahnikzad.netlify.app) | [Zoho Afghanistan Community](https://www.linkedin.com/groups/zoho-afghanistan)

---

## 📋 Overview

This Deluge script **bulk-syncs the custom status of Zoho Projects** by reading the first task's status within each project and updating the project's custom status to match.

Designed for portals with large numbers of projects (hundreds or thousands), it processes **100 records per run** using a simple page-based approach.

---

## ✅ Use Case

When project statuses fall out of sync with task statuses — for example after a migration, bulk import, or manual data entry — this script corrects them automatically in batches without opening each project manually.

---

## ⚙️ How It Works

```
Portal ID (auto-detected)
        ↓
Load all Project Custom Statuses into a Map
        ↓
Fetch 100 Projects for the selected page
        ↓
For each Project → Get first Task → Read Task Status
        ↓
Match Task Status Name → Project Custom Status ID
        ↓
If status differs → Update Project Custom Status
        ↓
Log: Updated / Skipped / Failed summary
```

---

## 🚀 Setup & Usage

### 1. Prerequisites

- Zoho Projects account with API access
- A Zoho Projects connection in your Deluge environment named exactly: `zoho_projects`
- Task status names must **exactly match** project custom status names (case-sensitive)

### 2. Add the Script

1. Go to **Zoho Projects → Automation → Functions**
2. Click **New Function** → choose **Standalone**
3. Copy the contents of `bulk_update_project_status_from_task_status.js`
4. Paste into the Deluge editor
5. Save the function

### 3. Run by Page

Change the `page_number` variable in the script:

```javascript
page_number = 85; // ← Change this value
```

| `page_number` | Records Processed |
| :-----------: | :---------------- |
|       1       | 1 – 100           |
|       2       | 101 – 200         |
|      10       | 901 – 1,000       |
|      85       | 8,401 – 8,466     |

> **Formula:** `start_index = (page_number - 1) * 100 + 1`

### 4. View Results

Check the **Logs** tab after each run:

```
===================================
=== PAGE 85 SUMMARY ===
Total Processed   : 66
Success (Updated) : 52
Failed            : 0
Skipped           : 14
===================================
```

---

## 📁 File Structure

```
📂 bulk-update-project-status-from-task-status/
├── bulk_update_project_status_from_task_status.js   ← Main Deluge script
└── README.md                                         ← This file
```

> Note: The `.js` extension is used for GitHub syntax highlighting.  
> This is a **Zoho Deluge** script — paste it into the Zoho Projects Deluge editor, not a Node.js environment.

---

## ⚠️ Important Notes

- Processes only the **first task** of each project to determine the status
- Projects where task status has **no matching project custom status** are skipped
- Projects already on the correct status are skipped (no unnecessary API calls)
- Portal ID is detected **automatically** — no hardcoding needed
- Zoho API limit is **100 records per request** — hence page-based processing
- Deluge supports `for each` loops only — no `while` loops

---

## 🔗 More Free Deluge Scripts

Check out 55+ free Deluge automation scripts:  
👉 [github.com/rafiullahnikzad](https://github.com/rafiullahnikzad)

---

## 👤 Author

**Rafiullah Nikzad**  
Senior Zoho Developer @ CloudZ Technologies  
🌐 [rafiullahnikzad.netlify.app](https://rafiullahnikzad.netlify.app)  
💼 [LinkedIn](https://www.linkedin.com/in/rafiullahnikzad)  
👥 Founder, Zoho Afghanistan Community (10,000+ members)

---

## 📄 License

MIT License — free to use, modify, and share with attribution.
