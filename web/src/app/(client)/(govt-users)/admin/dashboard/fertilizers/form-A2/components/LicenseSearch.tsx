import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface LicenseSearchProps {
    searchLicenseNumber: string;
    setSearchLicenseNumber: (value: string) => void;
    handleLicenseSearch: () => void;
    isSearching: boolean;
}

const LicenseSearch: React.FC<LicenseSearchProps> = ({
    searchLicenseNumber,
    setSearchLicenseNumber,
    handleLicenseSearch,
    isSearching,
}) => (
    <Card style={{ backgroundColor: 'white' }}>
        <CardHeader>
            <CardTitle>License Search</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        value={searchLicenseNumber}
                        onChange={(e) => setSearchLicenseNumber(e.target.value)}
                        placeholder="Enter license number to search"
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                </div>
                <Button
                    type="button"
                    onClick={handleLicenseSearch}
                    className="h-10 bg-olms-linear-gradient text-white py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                    style={{ background: `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)` }}
                    disabled={isSearching}
                >
                    {isSearching ? 'Searching...' : 'Search'}
                </Button>
            </div>
        </CardContent>
    </Card>
);

export default LicenseSearch;
