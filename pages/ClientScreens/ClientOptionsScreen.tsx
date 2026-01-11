import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '../../lib/supabase'

const ClientOptionsScreen = () => {
    return (
        <SafeAreaView>
            <TouchableOpacity style={{ padding: 20, borderBottomWidth: 1, borderBottomColor: '#ccc' }} onPress={() => { supabase.auth.signOut() }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#FF0000' }}>Logout</Text>
            </TouchableOpacity>
        </SafeAreaView>
    )
}

export default ClientOptionsScreen

const styles = StyleSheet.create({})