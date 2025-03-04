import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppointmentRequest {
  id: string;
  name: string;
  date: string;
  time: string;
  service: string;
  status: "pending" | "accepted" | "declined" | "rescheduled";
  phone: string;
  notes?: string;
}

interface AppointmentRequestsWidgetProps {
  appointments?: AppointmentRequest[];
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
  onReschedule?: (id: string) => void;
}

const AppointmentRequestsWidget = ({
  appointments = [
    {
      id: "1",
      name: "John Smith",
      date: "2023-06-15",
      time: "10:00 AM",
      service: "Consultation",
      status: "pending",
      phone: "(555) 123-4567",
      notes: "First-time caller, interested in premium plan",
    },
    {
      id: "2",
      name: "Sarah Johnson",
      date: "2023-06-16",
      time: "2:30 PM",
      service: "Follow-up",
      status: "pending",
      phone: "(555) 987-6543",
    },
    {
      id: "3",
      name: "Michael Brown",
      date: "2023-06-17",
      time: "11:15 AM",
      service: "Demo Request",
      status: "pending",
      phone: "(555) 456-7890",
      notes: "Referred by existing customer",
    },
  ],
  onAccept = (id) => console.log(`Accepted appointment ${id}`),
  onDecline = (id) => console.log(`Declined appointment ${id}`),
  onReschedule = (id) => console.log(`Reschedule appointment ${id}`),
}: AppointmentRequestsWidgetProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const pendingAppointments = appointments.filter(
    (app) => app.status === "pending",
  );

  return (
    <Card className="w-full h-full bg-white overflow-hidden">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold">
              Appointment Requests
            </CardTitle>
            <CardDescription>
              Manage incoming appointment requests
            </CardDescription>
          </div>
          <Badge variant="secondary" className="ml-2">
            {pendingAppointments.length} Pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[300px] overflow-y-auto">
          {pendingAppointments.length > 0 ? (
            <div className="divide-y">
              {pendingAppointments.map((appointment) => (
                <div key={appointment.id} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-sm">
                        {appointment.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {appointment.phone}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatDate(appointment.date)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {appointment.time}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center mb-2">
                    <Badge
                      variant="outline"
                      className="bg-blue-50 text-blue-700 border-blue-200"
                    >
                      {appointment.service}
                    </Badge>
                    {appointment.notes && (
                      <p className="text-xs text-gray-500 ml-2 truncate">
                        {appointment.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex space-x-2 mt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 bg-green-50 text-green-700 border-green-200 hover:bg-green-100 hover:text-green-800"
                      onClick={() => onAccept(appointment.id)}
                    >
                      <Check className="h-4 w-4 mr-1" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 bg-red-50 text-red-700 border-red-200 hover:bg-red-100 hover:text-red-800"
                      onClick={() => onDecline(appointment.id)}
                    >
                      <X className="h-4 w-4 mr-1" /> Decline
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:text-gray-800"
                      onClick={() => onReschedule(appointment.id)}
                    >
                      <Calendar className="h-4 w-4 mr-1" /> Reschedule
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <Calendar className="h-12 w-12 text-gray-300 mb-3" />
              <h3 className="text-lg font-medium text-gray-900">
                No pending appointments
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                All appointment requests have been handled.
              </p>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="border-t bg-gray-50 p-4">
        <Button variant="outline" className="w-full">
          View All Appointments
        </Button>
      </CardFooter>
    </Card>
  );
};

export default AppointmentRequestsWidget;
