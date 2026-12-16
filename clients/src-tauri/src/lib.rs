use serde::Serialize;

#[derive(Serialize)]
struct ClientRuntimeInfo {
    app_name: &'static str,
    version: &'static str,
    platform: &'static str,
    arch: &'static str,
    api_origin: &'static str,
}

#[derive(Serialize)]
struct DesktopUpdateInfo {
    version: String,
    current_version: String,
    body: Option<String>,
    date: Option<String>,
}

#[tauri::command]
fn get_client_runtime_info() -> ClientRuntimeInfo {
    ClientRuntimeInfo {
        app_name: "三七弦 · 大模型展廊",
        version: env!("CARGO_PKG_VERSION"),
        platform: std::env::consts::OS,
        arch: std::env::consts::ARCH,
        api_origin: "https://sanqixian.com",
    }
}

#[tauri::command]
fn open_external_url(app: tauri::AppHandle, url: String) -> Result<(), String> {
    if !url.starts_with("https://") {
        return Err("Only https URLs are allowed".into());
    }
    use tauri_plugin_opener::OpenerExt;
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn check_desktop_update(app: tauri::AppHandle) -> Result<Option<DesktopUpdateInfo>, String> {
    #[cfg(desktop)]
    {
        use tauri_plugin_updater::UpdaterExt;

        let updater = app.updater().map_err(|e| e.to_string())?;
        if let Some(u) = updater.check().await.map_err(|e| e.to_string())? {
            Ok(Some(DesktopUpdateInfo {
                version: u.version.clone(),
                current_version: u.current_version.clone(),
                body: u.body.clone(),
                date: u.date.map(|d| d.to_string()),
            }))
        } else {
            Ok(None)
        }
    }

    #[cfg(not(desktop))]
    {
        let _ = app;
        Ok(None)
    }
}

#[tauri::command]
async fn install_desktop_update(app: tauri::AppHandle) -> Result<bool, String> {
    #[cfg(desktop)]
    {
        use std::sync::{
            atomic::{AtomicU64, Ordering},
            Arc,
        };
        use tauri::Emitter;
        use tauri_plugin_updater::UpdaterExt;

        let updater = app.updater().map_err(|e| e.to_string())?;
        if let Some(u) = updater.check().await.map_err(|e| e.to_string())? {
            let downloaded = Arc::new(AtomicU64::new(0));
            let progress_dl = Arc::clone(&downloaded);
            let progress_app = app.clone();
            let finish_app = app.clone();

            u.download_and_install(
                move |chunk_len, content_len| {
                    let acc = progress_dl.fetch_add(chunk_len as u64, Ordering::Relaxed)
                        + (chunk_len as u64);
                    let _ = progress_app.emit(
                        "sqx-updater-progress",
                        serde_json::json!({
                            "downloaded": acc,
                            "total": content_len,
                        }),
                    );
                },
                move || {
                    let _ = finish_app.emit("sqx-updater-installing", true);
                },
            )
            .await
            .map_err(|e| e.to_string())?;

            app.restart();
        }
        Ok(false)
    }

    #[cfg(not(desktop))]
    {
        let _ = app;
        Ok(false)
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_os::init())
        .setup(|app| {
            #[cfg(desktop)]
            app.handle()
                .plugin(tauri_plugin_updater::Builder::new().build())?;
            #[cfg(not(desktop))]
            let _ = app;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_client_runtime_info,
            open_external_url,
            check_desktop_update,
            install_desktop_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running Sanqixian LLM Gallery client");
}
