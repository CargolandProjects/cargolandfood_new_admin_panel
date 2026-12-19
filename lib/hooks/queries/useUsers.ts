import { UserAcquisitionCategory, users } from "@/lib/services/users.service";
import { useQuery } from "@tanstack/react-query";

export const useUserAcquisitionData = ({
  page,
  limit,
  day,
  month,
  year,
  date,
  category,
  search,
}: {
  page: number;
  limit: number;
  day?: string;
  month?: string;
  year?: string;
  date?: string;
  category?: UserAcquisitionCategory;
  search?: string;
}) => {
  return useQuery({
    queryKey: [
      "user-acquisition-data",
      page,
      limit,
      day,
      month,
      year,
      date,
      category,
      search,
    ],
    queryFn: () =>
      users.getUserAcquisitionData({
        page,
        limit,
        day,
        month,
        year,
        date,
        category,
        search,
      }),
    select: (res) => res.data.data,
  });
};
