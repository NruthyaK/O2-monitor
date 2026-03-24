import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAddReading, useCreateAlert } from "@/hooks/useOxygenData";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Cylinder } from "@/services/oxygenService";
import { cylinderRuntimeSimulation } from "@/services/cylinderRuntimeSimulationService";

const formSchema = z.object({
  cylinderId: z.string().min(1, "Please select a cylinder"),
  cylinderCode: z.string().min(1, "Cylinder code is required"),
  location: z.string().min(1, "Location is required"),
  oxygenLevelPercentage: z.string().transform(Number).pipe(z.number().min(0).max(100)),
  pressurePsi: z.string().transform(Number).pipe(z.number().min(0)),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface OxygenReadingFormProps {
  facilityId: string;
  cylinders: Cylinder[];
  initialValues?: {
    cylinderId?: string;
    cylinderCode?: string;
  };
  onSuccess?: () => void;
}

const PRESET_CYLINDER_TYPES = [
  { value: "type-b-portable", label: "Type B - Portable Cylinder" },
  { value: "type-d-medium", label: "Type D - Medium Cylinder" },
  { value: "type-e-standard", label: "Type E - Standard Cylinder" },
  { value: "type-f-large", label: "Type F - Large Cylinder" },
  { value: "type-g-industrial", label: "Type G - Industrial Cylinder" },
  { value: "type-h-high-capacity", label: "Type H - High Capacity Cylinder" },
  { value: "liquid-oxygen-tank", label: "Liquid Oxygen Tank" },
];

export const OxygenReadingForm = ({
  facilityId,
  cylinders,
  initialValues,
  onSuccess,
}: OxygenReadingFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { mutateAsync: addReading } = useAddReading();
  const { mutateAsync: createAlert } = useCreateAlert();
  const queryClient = useQueryClient();
  const availableCylinders = useMemo(
    () =>
      cylinders
        .filter((cylinder): cylinder is Cylinder & { id: string } => Boolean(cylinder.id))
        .map((cylinder) => ({
          value: cylinder.id,
          label: `${cylinder.serialNumber} - ${cylinder.location || "Unknown"}`,
          code: cylinder.serialNumber,
          location: cylinder.location || "Unknown",
        })),
    [cylinders]
  );
  const cylinderOptions = useMemo(
    () => [
      ...availableCylinders,
      ...PRESET_CYLINDER_TYPES.map((preset) => ({
        ...preset,
        code: preset.value.toUpperCase(),
        location: "Unknown",
      })),
    ],
    [availableCylinders]
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cylinderId: initialValues?.cylinderId || "",
      cylinderCode: initialValues?.cylinderCode || "",
      location: "",
      oxygenLevelPercentage: 85,
      pressurePsi: 0,
      notes: "",
    },
  });

  const watchedCylinderId = form.watch("cylinderId");

  useEffect(() => {
    if (watchedCylinderId) {
      const selected = cylinderOptions.find((opt) => opt.value === watchedCylinderId);
      if (selected) {
        if (selected.code) {
          form.setValue("cylinderCode", selected.code);
        }
        if (selected.location && selected.location !== "Unknown") {
          form.setValue("location", selected.location);
        }
      }
    }
  }, [watchedCylinderId, cylinderOptions, form]);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const oxygenLevel = values.oxygenLevelPercentage;
      let status: "normal" | "warning" | "critical" = "normal";

      if (oxygenLevel < 20) {
        status = "critical";
      } else if (oxygenLevel < 50) {
        status = "warning";
      }

      const isSimulatedCylinder = values.cylinderId.startsWith("sim-");
      const selectedOption = cylinderOptions.find(
        (option) => option.value === values.cylinderId
      );
      const selectedLocation = selectedOption?.location || "Unknown";

      // Always route through simulation to ensure the cylinder is tracked in the dashboard's real-time views
      await cylinderRuntimeSimulation.recordManualReading({
        facilityId,
        cylinderId: values.cylinderId,
        cylinderCode: values.cylinderCode,
        location: values.location,
        pressurePsi: values.pressurePsi,
        oxygenLevelPercentage: oxygenLevel,
        notes: values.notes,
      });

      // Manually invalidate queries because we bypassed the hook's automatic invalidation
      await queryClient.invalidateQueries({ queryKey: ["readings", facilityId] });
      await queryClient.invalidateQueries({ queryKey: ["cylinders", facilityId] });
      await queryClient.invalidateQueries({ queryKey: ["alerts", facilityId] });
      await queryClient.invalidateQueries({ queryKey: ["all-alerts", facilityId] });
      await queryClient.invalidateQueries({ queryKey: ["oxygenStats", facilityId] });

      // Create alert if reading is critical or warning
      if (status !== "normal") {
        const cylinder = cylinders.find((c) => c.id === values.cylinderId);
        const location = cylinder?.location || selectedLocation;
        await createAlert({
          cylinderId: values.cylinderId,
          type: status === "critical" ? "critical" : "warning",
          message: `${values.cylinderCode} at ${location} oxygen level at ${oxygenLevel}% (${status})`,
          timestamp: new Date(),
          read: false,
          facilityId,
          actionRequired: status === "critical",
        });
      }

      toast.success("Oxygen reading recorded successfully");
      form.reset({
        cylinderId: values.cylinderId,
        cylinderCode: values.cylinderCode,
        location: values.location,
        oxygenLevelPercentage: 85,
        pressurePsi: 0,
        notes: "",
      });
      onSuccess?.();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to record reading";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 glass-panel p-6 rounded-2xl">
        <FormField
          control={form.control}
          name="cylinderId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cylinder</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a cylinder" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {cylinderOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Choose from your configured cylinders or preset cylinder types.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="oxygenLevelPercentage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Oxygen Level (%)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="85"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Current oxygen level percentage (0-100%)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="cylinderCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cylinder Code</FormLabel>
              <FormControl>
                <Input placeholder="SIM-CYL-001" {...field} />
              </FormControl>
              <FormDescription>
                Enter the cylinder code manually.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="ICU - Ward 4" {...field} />
              </FormControl>
              <FormDescription>
                Specify where the cylinder is located.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="pressurePsi"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pressure (PSI)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  placeholder="2000"
                  {...field}
                />
              </FormControl>
              <FormDescription>Current pressure in PSI</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add any additional notes..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Recording..." : "Record Reading"}
        </Button>
      </form>
    </Form>
  );
};
