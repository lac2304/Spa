import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; //
import type { Service, ServiceOption } from '../../../types';

type ServiceInfoProps = {
    service: Service;
};

export default function ServiceInfo({ service }: ServiceInfoProps) {
    const [selectedOption, setSelectedOption] = useState<ServiceOption | null>(null);
    const navigate = useNavigate(); //

    useEffect(() => {
        if (service.options && service.options.length > 0) {
            setSelectedOption(service.options[0]);
        } else {
            setSelectedOption(null);
        }
    }, [service]);

    // HÀM XỬ LÝ KHI BẤM NÚT ĐẶT HẸN
    const handleBooking = () => {
        if (!selectedOption) return;

        // Chuyển hướng và gửi kèm Object dịch vụ hiện tại qua state ẩn
        navigate('/booking', {
            state: {
                autoSelectedService: {
                    ...service,
                    selectedOption: selectedOption
                }
            }
        });
    };

    return (
        <div className="w-full md:w-1/2 flex flex-col min-h-full">
            <h1 className="text-4xl md:text-5xl font-serif text-stone-900 mb-4 leading-tight">
                {service.name}
            </h1>

            <div className="text-xl text-stone-700 tracking-wide mb-6">
                {selectedOption
                    ? `${selectedOption.price.toLocaleString('vi-VN')} VND`
                    : 'Liên hệ'}
            </div>

            {/* CHỌN OPTION */}
            {service.options && service.options.length > 0 && (
                <div className="mb-6">
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3">Chọn gói dịch vụ:</p>
                    <div className="flex flex-wrap gap-2">
                        {service.options.map((option) => (
                            <button
                                key={option.id}
                                onClick={() => setSelectedOption(option)}
                                className={`px-4 py-2 text-xs font-medium border transition-all ${selectedOption?.id === option.id
                                    ? 'border-[#8d6e63] bg-[#8d6e63] text-white shadow-md'
                                    : 'border-stone-200 text-stone-600 hover:border-stone-400'
                                    }`}
                            >
                                {option.optionName
                                    ? `${option.optionName} ${option.durationMinutes} Phút`
                                    : `${option.durationMinutes} Phút`
                                }
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="w-12 h-[1px] bg-stone-300 mb-6"></div>

            <p className="text-stone-600 leading-relaxed mb-6 text-justify text-sm md:text-base whitespace-pre-line">
                {service.description}
            </p>

            {service.notes && service.notes.length > 0 && (
                <div className="flex flex-col gap-3 text-sm text-stone-500 mb-8">
                    <strong className="font-semibold text-stone-700">*** Xin lưu ý:</strong>
                    <ul className="list-disc pl-5 space-y-2">
                        {service.notes.map((note, index) => (
                            <li key={index}>{note}</li>
                        ))}
                    </ul>
                </div>
            )}

            <button
                onClick={handleBooking}
                className="w-full md:w-auto md:px-16 bg-[#2c3329] hover:bg-black text-white py-4 rounded-sm font-medium tracking-wide transition-colors shadow-sm mt-auto"
            >
                Đặt hẹn
            </button>
        </div>
    );
}