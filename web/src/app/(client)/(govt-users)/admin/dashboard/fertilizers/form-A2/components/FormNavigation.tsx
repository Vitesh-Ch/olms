import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface FormNavigationProps {
    showCreateForm: boolean;
    handleCreateNewLicense: () => void;
    resetState: () => void;
}

const FormNavigation: React.FC<FormNavigationProps> = ({ showCreateForm, handleCreateNewLicense, resetState }) => (
    <div className="flex justify-between items-center">
        <Button type="button" variant="ghost" size="icon" onClick={resetState}>
            <ArrowLeft className="h-5 w-5 ml-6" /> Back
        </Button>
    </div>
);

export default FormNavigation;
