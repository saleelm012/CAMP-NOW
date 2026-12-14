import { MapPin, Phone, House, BriefcaseBusiness } from "lucide-react";

const OrderDeliveryAddress = ({ address }) => {
  if (!address) {
    return (
      <section className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-neutral-900">
          Delivery Address
        </h2>

        <p className="mt-2.5 text-sm text-neutral-500">
          Delivery address unavailable.
        </p>
      </section>
    );
  }

  // Address Type Icon

  const AddressIcon =
    address.addressType === "Home"
      ? House
      : address.addressType === "Work"
        ? BriefcaseBusiness
        : MapPin;

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Section Header */}

      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
            <MapPin size={19} />
          </div>

          <h2 className="text-base font-bold tracking-tight text-neutral-900">
            Delivery Address
          </h2>
        </div>

        {/* Address Type */}

        {address.addressType && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5CBD3] bg-[#FDF0F2] px-2.5 py-1 text-xs font-bold text-[#8B1D2C]">
            <AddressIcon size={12} />

            {address.addressType}
          </span>
        )}
      </div>

      {/* Address Details */}

      <div className="space-y-4 p-5">
        {/* Customer Name */}

        <h3 className="break-words text-base font-bold text-neutral-900">
          {address.fullName}
        </h3>

        {/* Complete Address */}

        <address className="space-y-1 break-words text-sm not-italic leading-relaxed text-neutral-600">
          <p>{address.addressLine1}</p>

          {address.addressLine2 && <p>{address.addressLine2}</p>}

          {address.landmark && (
            <p className="text-neutral-500">Landmark: {address.landmark}</p>
          )}

          <p>
            {address.city}, {address.state}
          </p>

          <p>PIN Code: {address.pincode}</p>

          <p>{address.country}</p>
        </address>

        {/* Customer Phone Number */}

        <div className="flex items-center gap-2.5 rounded-xl border border-neutral-200/80 bg-[#FBFBFC] px-3.5 py-2.5">
          <Phone size={15} className="shrink-0 text-[#8B1D2C]" />

          <span className="break-all text-sm font-semibold text-neutral-800">
            {address.phone}
          </span>
        </div>
      </div>
    </section>
  );
};

export default OrderDeliveryAddress;
