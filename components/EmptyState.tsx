import React from 'react';
import { FileQuestion } from 'lucide-react';

interface EmptyStateProps {
    title: string;
    description: string;
    action?: React.ReactNode;
    icon?: React.ElementType;
}

const EmptyState: React.FC<EmptyStateProps> = ({
    title,
    description,
    action,
    icon: Icon = FileQuestion
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 hover:bg-slate-50 transition-colors">
            <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                <Icon className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">{title}</h3>
            <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
                {description}
            </p>
            {action}
        </div>
    );
};

export default EmptyState;
