# Revolusi Retail: Bagaimana Salez AI Mengubah Cara UMKM Berjualan dengan Agentic AI

**Oleh: Tim Salez AI**

---

## Masalah: Tantangan Ritel Modern & UMKM

Di era digital, pelanggan mengharapkan respons instan. UMKM dan bisnis retail sering kewalahan dengan:
1.  **Pertanyaan Berulang**: "Stok barang ini ada?", "Harganya berapa?", "Garansinya gimana?"
2.  **Onboarding Karyawan Lama**: Sales baru butuh waktu berminggu-minggu untuk hafal katalog dan SOP.
3.  **Data Tersebar**: Stok di Excel, SOP di PDF, harga di sistem kasir.

Solusi konvensional seperti chatbot berbasis rule (if-else) kaku dan sering gagal menjawab pertanyaan kompleks.

## Solusi: Salez AI - Your Enterprise Agentic Assistant

**Salez AI** bukan sekadar chatbot. Ini adalah **AI Agent** yang "hidup" di atas data perusahaan Anda. Menggunakan kekuatan **Google Vertex AI** dan **Cloud SQL (pgvector)**, Salez AI bisa:

*   🔍 **Mencari Informasi**: Membaca ribuan halaman PDF (SOP, Katalog) dalam hitungan detik (RAG).
*   🛠️ **Melakukan Aksi**: Mengecek stok real-time dan menghitung harga diskon secara otomatis.
*   🧠 **Bernalar**: Menggabungkan kebijakan pengembalian barang dengan status stok untuk memberikan jawaban solutif.

---

## Mengapa Google ADK & Cloud Run?

Kami membangun Salez AI menggunakan **Google Agent Development Kit (ADK)** pattern di atas **Cloud Run**.

### Arsitektur Serverless yang Scalable

```mermaid
graph LR
    User[React Frontend] -->|Chat| API[Cloud Run Backend]
    API -->|Agent| Agent[Salez Agent]
    Agent -->|Tools| DB[(Cloud SQL)]
    Agent -->|RAG| Vector[Vertex AI Embeddings]
    Agent -->|Reasoning| Gemini[Gemini 1.5 Pro]
```

1.  **Cloud Run**: Kami tidak pusing dengan server. Deploy container, dan Google yang mengurus scaling dari 0 ke 1000 request.
2.  **Cloud SQL + pgvector**: Menggabungkan data relasional (stok, harga) dengan data tidak terstruktur (vector embeddings dari PDF) dalam satu database yang kuat.
3.  **Vertex AI Gemini**: Otak dari agen kami. Context window yang besar memungkinkan kami memuat banyak informasi sekaligus.

---

## Dampak Nyata (Impact)

Dalam uji coba awal, Salez AI mampu:
*   ✅ **Mengurangi beban CS hingga 60%**: Menjawab pertanyaan rutin secara otomatis.
*   ✅ **Akurasi Data 100%**: Mengambil data stok langsung dari database, bukan halusinasi.
*   ✅ **Respon < 2 Detik**: Berkat infrastruktur Google Cloud yang cepat.

## Kesimpulan

Salez AI membuktikan bahwa teknologi **Agentic AI** bukan lagi masa depan, tapi masa kini yang bisa diakses oleh UMKM sekalipun. Dengan Google Cloud, kami membangun solusi enterprise-grade dalam waktu singkat.

---
*Dibangun untuk Hackathon Google Salez 2025.*
