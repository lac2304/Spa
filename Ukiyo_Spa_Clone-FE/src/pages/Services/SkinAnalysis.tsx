import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from "react-webcam";
import { FiUploadCloud, FiCheckCircle, FiArrowRight, FiCamera, FiAlertCircle, FiRefreshCw, FiX, FiInfo } from 'react-icons/fi';
import aiApi from '../../services/aiApi';
import { treatmentMap } from '../../data/treatmentData';

const SkinAnalysis = () => {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null); // State quản lý thông báo lỗi bên phải
    const [isCameraOpen, setIsCameraOpen] = useState(false);

    const navigate = useNavigate();
    const webcamRef = useRef<Webcam>(null);

    const videoConstraints = {
        width: 1280,
        height: 720,
        facingMode: "user",
    };

    const base64ToFile = (base64String: string, filename: string) => {
        const arr = base64String.split(',');
        const mime = arr[0].match(/:(.*?);/)![1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) u8arr[n] = bstr.charCodeAt(n);
        return new File([u8arr], filename, { type: mime });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));
            setResult(null);
            setErrorMsg(null); // Xóa lỗi cũ khi có ảnh mới
            setIsCameraOpen(false);
        }
    };

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            const fileCaptured = base64ToFile(imageSrc, "capture.jpg");
            setFile(fileCaptured);
            setPreviewUrl(imageSrc);
            setIsCameraOpen(false);
            setResult(null);
            setErrorMsg(null);
        }
    }, [webcamRef]);

    const handleUpload = async () => {
        if (!file) return;
        setLoading(true);
        setErrorMsg(null);
        setResult(null);

        try {
            const response = await aiApi.predictSkin(file);

            if (response.data && response.data.status === "error") {
                const serverMessage = response.data.message;
                setErrorMsg(serverMessage || "Hệ thống không nhận diện được khuôn mặt. Vui lòng chụp rõ mặt!");
            }
            else if (response.data && response.data.status === "success") {
                setResult(response.data);
            }
            else {
                setErrorMsg("Phản hồi từ máy chủ không đúng định dạng.");
            }
        } catch (error: any) {
            console.error("Lỗi AI API:", error);
            setErrorMsg("Không thể kết nối đến hệ thống AI. Hãy đảm bảo Server Java và Python đang chạy!");
        } finally {
            setLoading(false);
        }
    };

    const treatmentInfo = result ? treatmentMap[result.prediction] : null;

    return (
        <div className="w-full bg-[#fcfaf8] min-h-screen flex flex-col items-center pt-6 pb-12 px-4 md:px-6">
            <div className="w-full max-w-6xl">
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-stone-100 p-6 md:p-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

                        <div className="flex flex-col space-y-6">
                            <div className="relative aspect-square w-full rounded-[2rem] overflow-hidden shadow-inner bg-stone-100 border border-stone-200 flex items-center justify-center">
                                {isCameraOpen ? (
                                    <div className="w-full h-full relative">
                                        <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={videoConstraints} className="w-full h-full object-cover" />
                                        <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-6">
                                            <button onClick={() => setIsCameraOpen(false)} className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-all"><FiX size={24} /></button>
                                            <button onClick={capture} className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl border-[6px] border-stone-200 hover:scale-105 transition-transform"><div className="w-14 h-14 bg-[#8d6e63] rounded-full"></div></button>
                                            <div className="p-3 opacity-0"><FiX size={24} /></div>
                                        </div>
                                    </div>
                                ) : previewUrl ? (
                                    <div className="w-full h-full group relative flex items-center justify-center bg-stone-200">
                                        <img src={previewUrl} alt="Preview" className="w-full h-full object-contain shadow-sm" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                                            <button onClick={() => setIsCameraOpen(true)} className="px-6 py-2 bg-white rounded-full text-sm font-bold flex items-center gap-2"><FiCamera /> Chụp lại</button>
                                            <label className="px-6 py-2 bg-stone-800 text-white rounded-full text-sm font-bold flex items-center gap-2 cursor-pointer">
                                                <FiUploadCloud /> Tải ảnh khác
                                                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                                            </label>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                                        <div className="flex gap-4 mb-6">
                                            <button onClick={() => setIsCameraOpen(true)} className="w-24 h-24 bg-white rounded-3xl shadow-sm border border-stone-200 flex items-center justify-center text-[#8d6e63] hover:bg-[#8d6e63] hover:text-white transition-all"><FiCamera size={40} /></button>
                                            <label className="w-24 h-24 bg-white rounded-3xl shadow-sm border border-stone-200 flex items-center justify-center text-stone-400 hover:border-[#8d6e63] hover:text-[#8d6e63] transition-all cursor-pointer">
                                                <FiUploadCloud size={40} /><input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                                            </label>
                                        </div>
                                        <h3 className="text-xl font-serif text-stone-800">Bắt đầu soi da ngay</h3>
                                        <p className="text-stone-400 text-sm mt-2 max-w-[250px]">Hãy để khuôn mặt nằm trọn trong khung hình để AI nhận diện chính xác</p>
                                    </div>
                                )}
                            </div>
                            <button onClick={handleUpload} disabled={loading || !file || isCameraOpen} className="w-full py-5 bg-[#2c3329] text-white font-bold tracking-[0.2em] rounded-2xl hover:bg-black disabled:opacity-30 transition-all flex items-center justify-center gap-3 shadow-lg">
                                {loading ? <FiRefreshCw className="animate-spin" /> : null}
                                {loading ? "ĐANG PHÂN TÍCH CHUYÊN SÂU..." : "PHÂN TÍCH KẾT QUẢ AI"}
                            </button>
                        </div>

                        {/* --- CỘT PHẢI: KẾT QUẢ / THÔNG BÁO LỖI / CHỜ --- */}
                        <div className="flex flex-col justify-center">

                            {/* 1. HIỆN LOADING KHI ĐANG QUÉT */}
                            {loading && (
                                <div className="space-y-8 animate-pulse">
                                    <div className="h-32 bg-stone-50 rounded-3xl"></div>
                                    <div className="space-y-4">
                                        <div className="h-6 bg-stone-50 w-3/4 rounded"></div>
                                        <div className="h-20 bg-stone-50 rounded-xl"></div>
                                        <div className="h-32 bg-stone-50 rounded-xl"></div>
                                    </div>
                                </div>
                            )}

                            {/* 2. HIỆN LỖI (VÍ DỤ: KHÔNG TÌM THẤY MẶT) */}
                            {!loading && errorMsg && (
                                <div className="animate-in fade-in zoom-in duration-500 text-center py-10 px-6 bg-red-50 rounded-[2rem] border border-red-100 shadow-sm">
                                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-red-100">
                                        <FiAlertCircle size={40} className="text-red-500" />
                                    </div>
                                    <h3 className="text-2xl font-serif text-red-900 mb-3">Thông báo hệ thống</h3>
                                    <p className="text-red-700 leading-relaxed mb-6 font-medium">
                                        {errorMsg}
                                    </p>
                                    <button
                                        onClick={() => { setPreviewUrl(null); setFile(null); setErrorMsg(null); }}
                                        className="px-6 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors shadow-sm"
                                    >
                                        Thử lại với hình ảnh khác
                                    </button>
                                </div>
                            )}

                            {/* 3. TRẠNG THÁI CHỜ BAN ĐẦU */}
                            {!loading && !errorMsg && !result && (
                                <div className="text-center py-12">
                                    <FiInfo size={48} className="mx-auto text-stone-200 mb-4" />
                                    <h3 className="text-2xl font-serif text-stone-800 mb-2">Chờ dữ liệu phân tích</h3>
                                    <p className="text-stone-500 max-w-xs mx-auto text-sm leading-relaxed text-center">Kết quả chẩn đoán và lộ trình điều trị cá nhân hóa sẽ xuất hiện tại đây sau khi quét ảnh thành công.</p>
                                </div>
                            )}

                            {/* 4. KHI CÓ KẾT QUẢ AI THÀNH CÔNG */}
                            {!loading && !errorMsg && result && (
                                <div className="animate-in fade-in slide-in-from-right-4 duration-700">
                                    <div className="bg-[#f9f7f5] rounded-3xl p-8 mb-8 border border-[#8d6e63]/10">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#8d6e63] bg-white px-3 py-1 rounded-full shadow-sm">Kết quả AI</span>
                                        <h2 className="text-4xl font-serif text-stone-800 mt-4 mb-2 capitalize">{result.prediction}</h2>
                                        <p className="text-stone-500 text-sm">Độ tin cậy: <span className="text-stone-800 font-bold">{result.confidence}</span></p>
                                    </div>

                                    {treatmentInfo && (
                                        <div className="space-y-6">
                                            <div>
                                                <h3 className="text-xl font-serif text-stone-800 mb-3">{treatmentInfo.title}</h3>
                                                <p className="text-stone-500 italic text-sm leading-relaxed border-l-2 border-[#8d6e63] pl-4">"{treatmentInfo.description}"</p>
                                            </div>
                                            <div className="bg-white border border-stone-100 rounded-2xl p-6 shadow-sm">
                                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-4">Các bước trị liệu đề xuất</h4>
                                                <div className="space-y-4">
                                                    {treatmentInfo.steps.map((step: string, idx: number) => (
                                                        <div key={idx} className="flex items-start gap-4">
                                                            <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-[#8d6e63]/10 text-[#8d6e63] flex items-center justify-center"><FiCheckCircle size={12} /></div>
                                                            <span className="text-sm text-stone-600 leading-relaxed">{step}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="pt-4 space-y-3">
                                                <p className="text-xs text-stone-400 mb-4 font-medium uppercase tracking-widest text-center italic">— Gợi ý liệu trình chi tiết —</p>
                                                {treatmentInfo.recommendServices?.map((srv: any, idx: number) => (
                                                    <div key={idx} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-[#8d6e63]/5 transition-colors group cursor-pointer border border-stone-100">
                                                        <span className="font-bold text-stone-800 text-sm">{srv.name}</span>
                                                        <button onClick={() => navigate(srv.url)} className="flex items-center gap-2 text-xs font-bold text-[#8d6e63] group-hover:gap-3 transition-all">XEM CHI TIẾT <FiArrowRight /></button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default SkinAnalysis;