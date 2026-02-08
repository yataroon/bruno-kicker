use serde::Serialize;
use std::fs;
use std::path::PathBuf;

#[derive(Serialize)]
struct BruRequest {
    name: String,
    method: String,
    url: String,
    file_path: String,
}

fn parse_bru_file(content: &str) -> Option<(String, String, String)> {
    let mut name = None;
    let mut method = None;
    let mut url = None;

    let mut in_meta = false;

    for line in content.lines() {
        let trimmed = line.trim();

        if trimmed == "meta {" {
            in_meta = true;
            continue;
        }
        if in_meta {
            if trimmed == "}" {
                in_meta = false;
                continue;
            }
            if let Some(val) = trimmed.strip_prefix("name:") {
                name = Some(val.trim().to_string());
            }
        }

        for m in &["get", "post", "put", "patch", "delete"] {
            if trimmed == format!("{} {{", m) {
                method = Some(m.to_uppercase());
            }
        }

        if let Some(val) = trimmed.strip_prefix("url:") {
            if method.is_some() && url.is_none() {
                url = Some(val.trim().to_string());
            }
        }
    }

    match (name, method, url) {
        (Some(n), Some(m), Some(u)) => Some((n, m, u)),
        _ => None,
    }
}

#[tauri::command]
fn list_bru_requests(collection_path: String) -> Result<Vec<BruRequest>, String> {
    let dir = PathBuf::from(&collection_path);
    if !dir.is_dir() {
        return Err(format!("Directory not found: {}", collection_path));
    }

    let mut requests = Vec::new();

    let entries = fs::read_dir(&dir).map_err(|e| e.to_string())?;
    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) == Some("bru") {
            if path.file_stem().and_then(|s| s.to_str()) == Some("folder") {
                continue;
            }
            let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
            if let Some((name, method, url)) = parse_bru_file(&content) {
                requests.push(BruRequest {
                    name,
                    method,
                    url,
                    file_path: path.to_string_lossy().to_string(),
                });
            }
        }
    }

    requests.sort_by(|a, b| a.name.cmp(&b.name));
    Ok(requests)
}


#[tauri::command]
fn list_environments(collection_path: String) -> Result<Vec<String>, String> {
    let dir = PathBuf::from(&collection_path);
    let env_dir = dir.parent().unwrap_or(&dir).join("environments");
    if !env_dir.is_dir() {
        return Ok(Vec::new());
    }

    let mut envs = Vec::new();
    let entries = fs::read_dir(&env_dir).map_err(|e| e.to_string())?;
    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) == Some("bru") {
            if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                envs.push(stem.to_string());
            }
        }
    }
    envs.sort();
    Ok(envs)
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet, list_bru_requests, list_environments])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
