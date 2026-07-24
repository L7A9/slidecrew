use base64::Engine;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

use printpdf::*;

#[derive(Debug, Serialize, Deserialize)]
struct PdfPageData {
    image_data: String,
    speaker_notes: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct PdfRequest {
    pages: Vec<PdfPageData>,
    include_notes: bool,
}

#[tauri::command]
fn generate_pdf(request: PdfRequest, save_path: String) -> Result<String, String> {
    let doc = PdfDocument::empty("SlideCrew Presentation");
    let page_w = Mm(254.0);
    let page_h = Mm(142.875);

    let font = doc
        .add_builtin_font(BuiltinFont::Helvetica)
        .map_err(|e| e.to_string())?;

    for (i, page_data) in request.pages.iter().enumerate() {
        let (page_idx, _) = doc.add_page(page_w, page_h, format!("Slide {}", i + 1));
        let page = doc.get_page(page_idx);
        let layer = page.add_layer("Content");

        let img_bytes = base64::engine::general_purpose::STANDARD
            .decode(&page_data.image_data)
            .map_err(|e| e.to_string())?;

        if let Ok(dynamic_image) = ::image::load_from_memory(&img_bytes) {
            let image = Image::from_dynamic_image(&dynamic_image);
            image.add_to_layer(
                layer,
                ImageTransform {
                    rotate: None,
                    translate_x: None,
                    translate_y: None,
                    scale_x: None,
                    scale_y: None,
                    dpi: None,
                },
            );
        }

        if request.include_notes {
            if let Some(notes) = &page_data.speaker_notes {
                if !notes.is_empty() {
                    let (notes_page_idx, _) =
                        doc.add_page(page_w, page_h, format!("Notes {}", i + 1));
                    let notes_page = doc.get_page(notes_page_idx);
                    let notes_layer = notes_page.add_layer("Notes");
                    notes_layer.use_text(notes.clone(), 12.0, Mm(20.0), page_h - Mm(20.0), &font);
                }
            }
        }
    }

    let bytes = doc.save_to_bytes().map_err(|e| e.to_string())?;
    fs::write(&save_path, bytes).map_err(|e| e.to_string())?;
    Ok(save_path)
}

#[tauri::command]
fn read_file_text(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn write_file_text(path: String, content: String) -> Result<(), String> {
    if let Some(parent) = Path::new(&path).parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::write(&path, &content).map_err(|e| e.to_string())
}

#[tauri::command]
fn file_exists(path: String) -> bool {
    Path::new(&path).exists()
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_sql::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            generate_pdf,
            read_file_text,
            write_file_text,
            file_exists,
        ])
        .run(tauri::generate_context!())
        .expect("error while running SlideCrew");
}
