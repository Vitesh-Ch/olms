import { PesticidesManufacturingAmendmentFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { Category } from "@/sharedutilities/enum/category";
import React from "react";
import { Text } from "@/components/ui/typography";
import { ManufacuringContent } from "../license/pesticides/analytics/ManufacturingContent";
import { Application } from "@/sharedinterfaces/application/Application.interface";

export function Analytics({ application }: { application?: Application }) {

  return (
    <div className="p-1 rounded-lg">
      {application?.applicationForm?.category === Category.PESTICIDE_HOUSEHOLD ? (
        <div><Text>No Analytics</Text></div>
      ) : (
        <>
          {application?.applicationForm?.category === Category.MANUFACTURING && (
            <ManufacuringContent formData={application.formData as PesticidesManufacturingAmendmentFormDataType} application={application} id={application.id} />
          )}
        </>
      )}
    </div>
  );
}
