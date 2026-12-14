use serde::Serialize;

#[derive(Serialize)]
struct ClientRuntimeInfo {
    app_name: &'static str,
    version: &'static str,
    platform: &'static str,
    arch: &'static str,
    api_origin: &'static str,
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_os::init())
        .invoke_handler(tauri::generate_handler![get_client_runtime_info])
        .run(tauri::generate_context!())
        .expect("error while running Sanqixian LLM Gallery client");
}
