import { InsecticideResponsiblePersonModification, ResponsiblePersonProps } from "../helpers/responsiblePersonHelper";


export function InsecticideInclusionOfResponsiblePerson({
  amendmentApplication,
  form,
}: Omit<ResponsiblePersonProps, 'mode'>) {
  return (
    <InsecticideResponsiblePersonModification
      amendmentApplication={amendmentApplication}
      form={form}
      mode="inclusionOfResponsiblePerson"
    />
  );
}

export function InsecticideChangeOfResponsiblePerson({
  amendmentApplication,
  form,
}: Omit<ResponsiblePersonProps, 'mode'>) {
  return (
    <InsecticideResponsiblePersonModification
      amendmentApplication={amendmentApplication}
      form={form}
      mode="changeOfResponsiblePerson"
    />
  );
}