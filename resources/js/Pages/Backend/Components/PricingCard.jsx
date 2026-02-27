import { useState } from "react"
import HyphenSvg from "@/Components/svgs/hyphenSvg.jsx"
import EditSave from "@/Pages/Backend/Components/EditSave.jsx"
import TrashSvg from "@/Components/svgs/TrashSvg.jsx"
import AddService from "@/Pages/Backend/Components/AddService.jsx"
import Swal from "sweetalert2"

export default function PricingCard({ pack, onDeleted }) {
    const [price, setPrice] = useState(pack.price)
    const [name, setName] = useState(pack.name)
    const [services, setServices] = useState(pack.package_services)
    const [editing, setEditing] = useState(false)
    const [editStatus, setEditStatus] = useState("")

    const deleteService = (serviceId) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then((result) => {
            if (result.isConfirmed) {
                axios
                    .post(route("admin.service.delete"), {
                        id: serviceId
                    })
                    .then((response) => {
                        setServices(services.filter((s) => s.id !== serviceId))
                        Swal.fire("Deleted!", "Your service has been deleted.", "success")
                    })
                    .catch((error) => {
                        console.error(error)
                        Swal.fire("Error!", "An error occurred while deleting the service.", "error")
                    })
            }
        })
    }

    const onServiceAdded = (newService) => {
        setServices([...services, newService])
    }

    const deletePackage = () => {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then((result) => {
            if (result.isConfirmed) {
                axios
                    .post(route("admin.pricing.delete"), {
                        id: pack.id
                    })
                    .then((response) => {
                        onDeleted(pack.id)
                        Swal.fire("Deleted!", "The package has been deleted.", "success")
                    })
                    .catch((error) => {
                        console.error(error)
                        Swal.fire("Error!", "An error occurred while deleting the package.", "error")
                    })
            }
        })
    }

    const updatePrice = () => {
        axios
            .post(route("admin.pricing.update"), {
                package_id: pack.id,
                price: price
            })
            .then((response) => {
                setEditStatus("Saved!")
            })
            .catch((error) => {
                setEditStatus("Error!")
            })
    }

    return (
        <div className="p-4 m-4 shadow-md bg-gray-50 text-gray-800 relative group/card">
            <button
                className="absolute top-2 right-2 hidden group-hover/card:block text-red-500"
                onClick={deletePackage}
            >
                <TrashSvg className="w-6 h-6" />
            </button>
            <div className="space-y-4">
                <div className="space-y-2">
                    <EditSave
                        className={"mb-2"}
                        displayHtml={<h3 className="text-xl font-semibold text-black">{name}</h3>}
                        displayData={name}
                        inputClassName="text-xl font-semibold"
                        dataUpdateSetter={setName}
                        updateRoute={route("admin.name.update")}
                        updateId={pack.id}
                    />

                    <EditSave
                        displayHtml={<h2 className={"text-4xl font-bold lg:text-5xl"}>${price}</h2>}
                        displayData={price}
                        inputClassName="text-4xl font-bold lg:text-5xl"
                        dataUpdateSetter={setPrice}
                        updateRoute={route("admin.pricing.update")}
                        updateId={pack.id}
                    />

                    {services.map((service, serviceIndex) => {
                        return (
                            <div className="flex flex-row items-center justify-between group" key={serviceIndex}>
                                <div className="flex flex-row items-center flex-grow">
                                    <HyphenSvg className="w-6 h-6 mt-1 mr-1" />
                                    <EditSave
                                        className="w-full"
                                        displayHtml={<span className="text-lg">{service.details}</span>}
                                        displayData={service.details}
                                        inputClassName="text-lg"
                                        dataUpdateSetter={(newData) => {
                                            const newServices = [...services]
                                            newServices[serviceIndex].details = newData
                                            setServices(newServices)
                                        }}
                                        updateRoute={route("admin.service.update")}
                                        updateId={service.id}
                                    />
                                </div>
                                <button
                                    className="hidden group-hover:block text-red-500 ml-2"
                                    onClick={() => deleteService(service.id)}
                                >
                                    <TrashSvg className="w-5 h-5" />
                                </button>
                            </div>
                        )
                    })}

                    <AddService packageId={pack.id} onAdded={onServiceAdded} />
                </div>
            </div>
        </div>
    )
}
