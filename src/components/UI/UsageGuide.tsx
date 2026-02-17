
import React, { useState } from 'react';
import { BookOpen, X, PenTool, Box, Thermometer, Zap } from 'lucide-react';

const UsageGuide: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-full text-indigo-400 hover:text-white flex items-center justify-center gap-2 p-3 rounded-lg border border-gray-800 hover:bg-gray-800 transition-all text-sm font-bold"
            >
                <BookOpen className="w-4 h-4" />
                使い方ガイド
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
                <div className="p-6 border-b border-gray-800 flex justify-between items-center sticky top-0 bg-gray-900 z-10">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-500" />
                        AI CAD 使い方ガイド
                    </h2>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="text-gray-500 hover:text-white p-2 rounded-full hover:bg-gray-800"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-8 text-gray-300">

                    {/* Step 1 */}
                    <section className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/30">
                            1
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <PenTool className="w-4 h-4" /> スケッチを描く
                            </h3>
                            <p className="text-sm leading-relaxed">
                                上部の「スケッチ」画面（2D Canvas）に、作りたい形状を手書きで描画してください。
                                <br />
                                <span className="text-xs text-gray-500">※ 立方体、円柱、球体などの基本的な形状を描くと認識精度が上がります。</span>
                            </p>
                            <ul className="list-disc list-inside text-sm text-gray-400 pl-2 space-y-1">
                                <li>寸法を記入 (例: <span className="text-indigo-300">"50mm"</span>)</li>
                                <li>材質名を記入 (例: <span className="text-indigo-300">"SUS304"</span>, <span className="text-indigo-300">"Aluminum"</span>)</li>
                            </ul>
                        </div>
                    </section>

                    {/* Step 2 */}
                    <section className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/30">
                            2
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Box className="w-4 h-4" /> 3Dモデル生成
                            </h3>
                            <p className="text-sm leading-relaxed">
                                サイドバーにある <span className="font-bold text-indigo-400">「3D生成」</span> ボタンを押してください。
                                AIがスケッチを解析し、3Dモデルを自動生成して下部のプレビュー画面に表示します。
                            </p>
                        </div>
                    </section>

                    {/* Step 3 */}
                    <section className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/30">
                            3
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Thermometer className="w-4 h-4" /> 熱膨張シミュレーション
                            </h3>
                            <p className="text-sm leading-relaxed">
                                サイドバーの <span className="font-bold text-indigo-400">「設計パラメータ」</span> パネルで材質や温度を変更できます。
                                温度スライダーを動かすと、熱膨張による寸法変化がリアルタイムで3Dモデルに反映されます。
                            </p>
                        </div>
                    </section>

                    {/* Step 4 */}
                    <section className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/30">
                            4
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Zap className="w-4 h-4" /> プロジェクト保存
                            </h3>
                            <p className="text-sm leading-relaxed">
                                サイドバーの <span className="font-bold text-indigo-400">「プロジェクト保存」</span> ボタンで、現在の設計データをJSONファイルとしてダウンロードできます。
                            </p>
                        </div>
                    </section>

                </div>

                <div className="p-6 border-t border-gray-800 bg-gray-900 rounded-b-2xl">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg font-bold transition-colors shadow-lg"
                    >
                        理解しました
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UsageGuide;
