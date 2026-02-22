import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { FertilizersFormOAndA2 } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizersFormInterfaces.interface';

interface SearchResultsProps {
    searchResults: FertilizersFormOAndA2[] | undefined;
    handleLicenseCardClick: (licenseId: string) => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({ searchResults, handleLicenseCardClick }) => (
    <Card>
        <CardHeader>
            <CardTitle>Search Results</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {searchResults?.map((license) => (
                    <Card
                        key={license.licenseId}
                        className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-blue-500"
                        onClick={() => handleLicenseCardClick(license.licenseId)}
                    >
                        <CardContent className="p-4">
                            <div className="space-y-2">
                                <div>
                                    <p className="text-sm text-gray-600">License Number</p>
                                    <p className="font-semibold">{license.licenseNumber}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Firm Name</p>
                                    <p className="font-semibold">{license.firmName}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">State</p>
                                    <p className="font-semibold">{license.manufacturingUnitAddress.state}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </CardContent>
    </Card>
);

export default SearchResults;
