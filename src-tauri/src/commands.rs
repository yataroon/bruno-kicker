use serde::Serialize;
use std::fs;
use std::path::PathBuf;

#[derive(Serialize)]
pub struct BruRequest {
    pub name: String,
    pub method: String,
    pub url: String,
    pub file_path: String,
}

/// 指定ディレクトリ内の`.bru`ファイルを読み取り、リクエスト定義の一覧を返す。
///
/// # Arguments
/// * `collection_path` - Brunoコレクションのサブフォルダパス（例: `pokemon`）
///
/// # Returns
/// パース済みの[`BruRequest`]のリスト（名前順ソート済み）
///
/// # Errors
/// ディレクトリが存在しない場合、またはファイル読み取りに失敗した場合
#[tauri::command]
pub fn list_bru_requests(collection_path: String) -> Result<Vec<BruRequest>, String> {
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

/// コレクションの`environments/`配下から利用可能な環境名の一覧を返す。
///
/// # Arguments
/// * `collection_path` - Brunoコレクションのサブフォルダパス
///
/// # Returns
/// 環境名（`.bru`ファイルの拡張子を除いたファイル名）のリスト（ソート済み）
#[tauri::command]
pub fn list_environments(collection_path: String) -> Result<Vec<String>, String> {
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

/// テンプレート用の挨拶コマンド。名前を受け取り挨拶メッセージを返す。
///
/// # Arguments
/// * `name` - 挨拶対象の名前
#[tauri::command]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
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
