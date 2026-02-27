import { useState } from "react"
import PlusSvg from "@/Components/svgs/PlusSvg.jsx"
import TextInput from "@/Components/TextInput.jsx"
import SaveSvg from "@/Components/svgs/SaveSvg.jsx"
import XCircleSvg from "@/Components/svgs/XCircleSvg.jsx"

export default function AddService({ packageId, onAdded }) {
    const [adding, setAdding] = useState(false)
    const [details, setDetails] = useState("")

    const saveService = () => {
        if (!details) return

        axios
            .post(route("admin.service.add"), {
                package_id: packageId,
                details: details
            })
            .then((response) => {
                onAdded(response.data.service)
                setDetails("")
                setAdding(false)
            })
            .catch((error) => {
                console.error(error)
            })
    }

    return (
        <div className="mt-4">
            {!adding ? (
                <button
                    className="flex items-center text-blue-600 hover:text-blue-800"
                    onClick={() => setAdding(true)}
                >
                    <PlusSvg className="w-5 h-5 mr-1" />
                    <span>Add Service</span>
                </button>
            ) : (
                <div className="flex flex-row items-center">
                    <TextInput
                        className="text-lg w-full"
                        placeholder="Service details..."
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                    />
                    <button title="Save" className="ml-2" onClick={saveService}>
                        <SaveSvg className="w-5 h-5" />
                    </button>
                    <button
                        title="Cancel"
                        className="ml-2 text-red-600"
                        onClick={() => {
                            setAdding(false)
                            setDetails("")
                        }}
                    >
                        <XCircleSvg className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    )
}
