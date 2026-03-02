// ============================================================
// SCRIPT: Bulk Update Project Custom Status from Task Status
// AUTHOR: Rafiullah Nikzad
// PLATFORM: Zoho Projects (Deluge)
// GITHUB: https://github.com/rafiullahnikzad
// COMMUNITY: Zoho Afghanistan (LinkedIn - 10,000+ members)
// VERSION: 1.0.0
// DATE: March 2026
// ============================================================
//
// DESCRIPTION:
//   Reads each project's first task status and syncs it to
//   the project's custom status field. Processes 100 records
//   per run using page-based pagination.
//
// HOW TO USE:
//   1. Open Zoho Projects > Automation > Functions
//   2. Create a new Standalone Function
//   3. Paste this script into the editor
//   4. Change `page_number` to the page you want to process
//   5. Click Run / Test
//
// PAGE REFERENCE:
//   Page 1  = Records 1   - 100
//   Page 2  = Records 101 - 200
//   Page 85 = Records 8401 - 8466
//
// REQUIREMENTS:
//   - Zoho Projects connection named: zoho_projects
//   - Task status names must exactly match project custom status names
//
// ============================================================

// ------------------------------------------------------------
// STEP 1: GET PORTAL ID DYNAMICALLY
// ------------------------------------------------------------
portals_url = "https://projectsapi.zoho.com/restapi/portals/";
portals_response = invokeurl
[
	url :portals_url
	type :GET
	connection:"zoho_projects"
];

portal_id = "";
if(portals_response.get("portals") != null && portals_response.get("portals").size() > 0)
{
	portal_id = portals_response.get("portals").get(0).get("id");
	info "Portal ID: " + portal_id;
}

// ------------------------------------------------------------
// STEP 2: LOAD PROJECT CUSTOM STATUSES INTO A MAP (run once)
// ------------------------------------------------------------
project_status_url = "https://projectsapi.zoho.com/restapi/portal/" + portal_id + "/module/projects/status/";
project_status_response = invokeurl
[
	url :project_status_url
	type :GET
	connection:"zoho_projects"
];

status_map = Map();
for each  pStatus in project_status_response
{
	status_map.put(pStatus.get("status_name"),pStatus.get("status_id") + "");
}
info "Status Map Loaded: " + status_map;

// ------------------------------------------------------------
// STEP 3: SET PAGE NUMBER
// *** CHANGE THIS VALUE to process a different page ***
// ------------------------------------------------------------
page_number = 85;
start_index = (page_number - 1) * 100 + 1;
info "=== PAGE " + page_number + " | Starting from index: " + start_index + " ===";

// ------------------------------------------------------------
// STEP 4: FETCH PROJECTS FOR THIS PAGE
// ------------------------------------------------------------
projects_url = "https://projectsapi.zoho.com/restapi/portal/" + portal_id + "/projects/?index=" + start_index + "&range=100";
projects_response = invokeurl
[
	url :projects_url
	type :GET
	connection:"zoho_projects"
];

if(projects_response.get("projects") != null && projects_response.get("projects").size() > 0)
{
	projects_list = projects_response.get("projects");
	info "Total Projects on this page: " + projects_list.size();

	success_count = 0;
	failed_count = 0;
	skipped_count = 0;

	for each  project in projects_list
	{
		proj_id = project.get("id");
		proj_name = project.get("name");
		current_status = project.get("custom_status_name");

		info "-----------------------------------";
		info "Processing: " + proj_name;
		info "Current Project Status: " + current_status;

		// --------------------------------------------------------
		// STEP 5: GET FIRST TASK OF THIS PROJECT
		// --------------------------------------------------------
		tasks_url = "https://projectsapi.zoho.com/restapi/portal/" + portal_id + "/projects/" + proj_id + "/tasks/";
		tasks_response = invokeurl
		[
			url :tasks_url
			type :GET
			connection:"zoho_projects"
		];

		if(tasks_response.get("tasks") != null && tasks_response.get("tasks").size() > 0)
		{
			task = tasks_response.get("tasks").get(0);
			task_status_name = task.get("status").get("name");
			info "Task Status: " + task_status_name;

			// --------------------------------------------------------
			// STEP 6: MATCH TASK STATUS NAME TO PROJECT STATUS ID
			// --------------------------------------------------------
			matched_status_id = status_map.get(task_status_name);

			if(matched_status_id != null && matched_status_id != "")
			{
				if(current_status != task_status_name)
				{
					info "UPDATING: " + current_status + " to " + task_status_name;

					// --------------------------------------------------------
					// STEP 7: UPDATE PROJECT CUSTOM STATUS
					// --------------------------------------------------------
					update_url = "https://projectsapi.zoho.com/restapi/portal/" + portal_id + "/projects/" + proj_id + "/";
					update_params = Map();
					update_params.put("custom_status",matched_status_id);
					update_response = invokeurl
					[
						url :update_url
						type :POST
						parameters:update_params
						connection:"zoho_projects"
					];

					if(update_response.get("projects") != null)
					{
						updated_status = update_response.get("projects").get(0).get("custom_status_name");
						info "SUCCESS: Status updated to " + updated_status;
						success_count = success_count + 1;
					}
					else
					{
						info "FAILED: " + update_response;
						failed_count = failed_count + 1;
					}
				}
				else
				{
					info "NO CHANGE: Status already matches";
					skipped_count = skipped_count + 1;
				}
			}
			else
			{
				info "SKIPPED: No matching project status for task status: " + task_status_name;
				skipped_count = skipped_count + 1;
			}
		}
		else
		{
			info "SKIPPED: No tasks found for project";
			skipped_count = skipped_count + 1;
		}
	}

	info "===================================";
	info "=== PAGE " + page_number + " SUMMARY ===";
	info "Total Processed   : " + projects_list.size();
	info "Success (Updated) : " + success_count;
	info "Failed            : " + failed_count;
	info "Skipped           : " + skipped_count;
	info "===================================";
}
else
{
	info "No projects found on page " + page_number;
}

return "success";