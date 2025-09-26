"use client";

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowDown, ArrowUp, Check, Loader2, Smile, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { calculateBmi } from '@/lib/utils';
import type { UnitSystem, BmiResult, HistoryEntry } from '@/lib/types';
import { getWellnessTipsAction } from '@/app/actions';

const formSchema = z.object({
  weight: z.coerce.number().positive('Weight must be positive'),
  height: z.coerce.number().optional(),
  height_ft: z.coerce.number().optional(),
  height_in: z.coerce.number().optional(),
  unit: z.enum(['metric', 'imperial']),
}).refine(data => {
  if (data.unit === 'imperial') {
    return (data.height_ft || 0) > 0 || (data.height_in || 0) > 0;
  }
  return (data.height || 0) > 0;
}, {
  message: 'Height must be positive.',
  path: ['height'],
});


type FormValues = z.infer<typeof formSchema>;

const BmiCategoryIcon = ({ category }: { category: BmiResult['category'] }) => {
  switch (category) {
    case 'Underweight':
      return <ArrowDown className="h-10 w-10 text-secondary-foreground" />;
    case 'Healthy Weight':
      return <Smile className="h-10 w-10 text-primary" />;
    case 'Overweight':
      return <ArrowUp className="h-10 w-10 text-accent" />;
    case 'Obesity':
      return <AlertTriangle className="h-10 w-10 text-destructive" />;
    default:
      return null;
  }
};

export default function BmiCalculator() {
  const { toast } = useToast();
  const [unit, setUnit] = useState<UnitSystem>('metric');
  const [result, setResult] = useState<BmiResult | null>(null);
  const [aiTips, setAiTips] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('bmi-history', []);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      unit: 'metric',
      weight: '' as unknown as number,
      height: '' as unknown as number,
      height_ft: '' as unknown as number,
      height_in: '' as unknown as number,
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    setAiTips('');

    let weight = data.weight;
    let height;

    if (unit === 'imperial') {
        height = (data.height_ft || 0) * 12 + (data.height_in || 0);
    } else {
        height = data.height || 0;
    }

    const bmiResult = calculateBmi(weight, height, unit);
    setResult(bmiResult);

    if (bmiResult.category !== 'Invalid input') {
      const newHistoryEntry: HistoryEntry = {
        id: new Date().toISOString(),
        ...bmiResult,
        weight,
        height,
        unit,
        date: new Date().toLocaleDateString(),
      };
      setHistory([newHistoryEntry, ...history].slice(0, 10));

      const tipsResponse = await getWellnessTipsAction({ bmi: bmiResult.bmi });
      if ('wellnessTips' in tipsResponse) {
        setAiTips(tipsResponse.wellnessTips);
      } else {
        toast({
          variant: 'destructive',
          title: 'AI Error',
          description: tipsResponse.error,
        });
      }
    } else {
      toast({
        variant: 'destructive',
        title: 'Invalid Input',
        description: 'Please check your weight and height.',
      });
    }

    setIsLoading(false);
  };
  
  const handleUnitChange = (value: string) => {
    const newUnit = value as UnitSystem;
    setUnit(newUnit);
    form.setValue('unit', newUnit);
    form.reset({
      unit: newUnit,
      weight: '' as unknown as number,
      height: '' as unknown as number,
      height_ft: '' as unknown as number,
      height_in: '' as unknown as number,
    });
    setResult(null);
    setAiTips('');
  };
  
  const clearForm = () => {
    form.reset({
      unit,
      weight: '' as unknown as number,
      height: '' as unknown as number,
      height_ft: '' as unknown as number,
      height_in: '' as unknown as number,
    });
    setResult(null);
    setAiTips('');
  };

  const clearHistory = () => {
    setHistory([]);
    toast({
      title: 'History Cleared',
      description: 'Your BMI history has been removed.',
    });
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold font-headline text-primary">BMI Wellness Calculator</h1>
        <p className="text-lg text-foreground/80 mt-2">
          Discover your Body Mass Index and get personalized AI-powered wellness tips.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Enter Your Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="unit"
                  render={() => (
                    <FormItem className="space-y-3">
                      <FormLabel>Unit System</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={handleUnitChange}
                          defaultValue={unit}
                          className="flex items-center space-x-4"
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="metric" />
                            </FormControl>
                            <FormLabel className="font-normal">Metric (kg, m)</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="imperial" />
                            </FormControl>
                            <FormLabel className="font-normal">Imperial (lbs, ft/in)</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight ({unit === 'metric' ? 'kg' : 'lbs'})</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder={unit === 'metric' ? 'e.g., 70' : 'e.g., 154'} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {unit === 'metric' ? (
                  <FormField
                    control={form.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Height (m)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="e.g., 1.75" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <div>
                    <FormLabel>Height</FormLabel>
                    <div className="flex gap-4 mt-2">
                      <FormField
                        control={form.control}
                        name="height_ft"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input type="number" placeholder="ft" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="height_in"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input type="number" placeholder="in" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}
                
                <div className="flex gap-4 pt-4">
                  <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
                    {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Calculating...</> : 'Calculate BMI'}
                  </Button>
                  <Button type="button" variant="outline" onClick={clearForm} className="w-full">
                    Clear
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-8">
            <AnimatePresence>
              {result && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <Card className="shadow-lg text-center">
                    <CardHeader>
                      <CardTitle>Your Result</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-4 p-6">
                      <BmiCategoryIcon category={result.category} />
                      <p className="text-6xl font-bold font-headline text-primary">{result.bmi.toFixed(1)}</p>
                      <p className="text-2xl font-semibold text-foreground/90">{result.category}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
            
            <AnimatePresence>
              {isLoading && !aiTips && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Card className="shadow-lg">
                    <CardContent className="p-6 flex items-center justify-center gap-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <p className="text-lg text-foreground/80">Generating your personalized tips...</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {aiTips && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <Card className="shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Check className="text-primary" />
                        AI-Powered Wellness Tips
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="prose prose-stone dark:prose-invert max-w-none text-foreground/90 whitespace-pre-wrap">
                      {aiTips}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
        </div>
      </div>

      {isClient && history.length > 0 && (
        <div className="mt-16">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl font-bold font-headline text-primary">Your History</h2>
            <Button variant="destructive" size="sm" onClick={clearHistory}>
              <Trash2 className="mr-2 h-4 w-4" />
              Clear History
            </Button>
          </div>
          <Card className="shadow-lg">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>BMI</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Weight</TableHead>
                    <TableHead className="text-right">Height</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map(entry => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.date}</TableCell>
                      <TableCell className="font-medium">{entry.bmi.toFixed(1)}</TableCell>
                      <TableCell>{entry.category}</TableCell>
                      <TableCell>{entry.weight} {entry.unit === 'metric' ? 'kg' : 'lbs'}</TableCell>
                      <TableCell className="text-right">
                        {entry.unit === 'metric' ? `${entry.height.toFixed(2)} m` : `${Math.floor(entry.height / 12)}' ${entry.height % 12}"`}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
