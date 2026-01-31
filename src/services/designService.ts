
import { supabase } from './supabase';
import { DesignComposition } from '../types/atelier';

export const DesignService = {
    /**
     * Saves a completed design composition to the user's vault.
     */
    async saveDesign(design: DesignComposition, title: string, userId: string) {
        try {
            const { data, error } = await supabase
                .from('designs')
                .insert([
                    {
                        user_id: userId,
                        title: title,
                        composition: design,
                        status: 'Draft' // Default status
                    }
                ])
                .select()
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error: any) {
            console.error('Error saving design:', error);
            return { data: null, error };
        }
    },

    /**
     * Retrieves all designs for the currently authenticated user.
     */
    async getUserDesigns() {
        try {
            const { data, error } = await supabase
                .from('designs')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return { data, error: null };
        } catch (error: any) {
            console.error('Error fetching designs:', error);
            return { data: null, error };
        }
    }
};
