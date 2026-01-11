import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getProjectDetails } from '../../utils/getProjectDetails';
import { applyToProject } from '../../utils/applyToProject';
import { Colors } from '../../constants/Theme';
import { checkIfApplied } from '../../utils/checkIfApplied';
import { checkStudentProfileExists } from '../../utils/checkStudentProfileExists';

const { width } = Dimensions.get('window');

const StudentViewProject = ({ route, navigation }) => {
    const { projectId } = route.params;
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isApplying, setIsApplying] = useState(false);
    const [isApplied, setIsApplied] = useState(false);
    const [hasStudentProfile, setHasStudentProfile] = useState<boolean | null>(null);

    useEffect(() => {
        const fetchDetails = async () => {
            setLoading(true);
            try {
                const [data, alreadyApplied, profileExists] = await Promise.all([
                    getProjectDetails(projectId),
                    checkIfApplied(projectId),
                    checkStudentProfileExists(),
                ]);
                setProject(data);
                setIsApplied(alreadyApplied);
                setHasStudentProfile(profileExists);
            } catch (error) {
                Alert.alert('Error', error.message || 'Unable to load project details.');
                setHasStudentProfile(false);
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [projectId]);

    const handleApply = async () => {
        try {
            setIsApplying(true);
            const success = await applyToProject(projectId);
            if (success) setIsApplied(true);
            setIsApplying(false);
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setIsApplying(false);
        }
    };

    const projectData = {
        coverImage: require('../../assets/cover.jpeg'),
        title: project?.title,
        category: project?.category,
        description: project?.description,
        techStack: project?.tech_stack,
        budget: `₹ ${project?.budget}`,
        deadline: project?.dead_line,
        status: project?.status,
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return '#28a745';
            case 'Pending': return '#ffc107';
            case 'Available': return '#007bff';
            default: return '#6c757d';
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#007bff" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Image source={projectData.coverImage} style={styles.coverImage} />

                <View style={styles.content}>
                    <Text style={styles.title}>{projectData.title}</Text>
                    <Text style={styles.category}>{projectData.category}</Text>

                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Description</Text>
                        <Text style={styles.description}>{projectData.description}</Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Skills Required</Text>
                        <Text style={[styles.sectionValue, { color: Colors.orangeDark }]}>{projectData.techStack}</Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Budget</Text>
                        <Text style={[styles.sectionValue, styles.budgetText]}>
                            {projectData.budget}
                        </Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Deadline</Text>
                        <Text style={styles.sectionValue}>{projectData.deadline}</Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Status</Text>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(projectData.status) }]}>
                            <Text style={styles.statusText}>{projectData.status}</Text>
                        </View>
                    </View>

                    {/* 🔹 APPLY BUTTON / MESSAGE */}
                    <View style={{ marginTop: 30 }}>
                        {hasStudentProfile === false ? (
                            <View style={styles.profileWarningWrapper}>
                                <Text style={styles.profileWarningText}>
                                    You need to have a student profile in order to apply.
                                </Text>
                                <TouchableOpacity
                                    style={styles.createProfileButton}
                                    onPress={() => navigation.navigate('EditStudentProfile')}
                                >
                                    <Text style={styles.createProfileButtonText}>Create Profile</Text>
                                </TouchableOpacity>
                            </View>
                        ) : isApplied ? (
                            <Text style={styles.alreadyAppliedText}>
                                ✅ You have already applied to this project. Please wait until the client reviews your application.
                            </Text>
                        ) : (
                            <TouchableOpacity
                                style={[styles.applyButton, isApplying && { opacity: 0.7 }]}
                                disabled={isApplying}
                                onPress={handleApply}
                            >
                                <Text style={styles.applyButtonText}>
                                    {isApplying ? 'Applying...' : 'Apply to this Project'}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    coverImage: { width: '100%', height: 250, backgroundColor: Colors.background },
    content: { padding: 20, backgroundColor: Colors.background },
    title: { fontSize: 26, fontWeight: '700', color: Colors.cyanDark, marginBottom: 8, lineHeight: 32 },
    category: { fontSize: 14, color: Colors.primary, fontWeight: '600', marginBottom: 24, textTransform: 'uppercase', letterSpacing: 0.5 },
    section: { marginBottom: 24 },
    sectionLabel: { fontSize: 18, fontWeight: '700', color: Colors.primary, marginBottom: 8 },
    description: { fontSize: 15, color: '#555', lineHeight: 24, textAlign: 'justify' },
    sectionValue: { fontSize: 15, color: '#555', lineHeight: 22 },
    budgetText: { fontSize: 20, fontWeight: '700', color: Colors.tertiary },
    statusBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, alignSelf: 'flex-start' },
    statusText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    applyButton: {
        backgroundColor: Colors.tertiary,
        paddingVertical: 15,
        borderRadius: 30,
        alignItems: 'center',
        elevation: 3,
    },
    applyButtonText: {
        color: Colors.primary,
        fontWeight: '700',
        fontSize: 16,
    },
    alreadyAppliedText: {
        textAlign: 'center',
        fontSize: 15,
        color: '#777',
        lineHeight: 22,
    },
    profileWarningWrapper: {
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
        backgroundColor: '#fff7e6',
        borderWidth: 1,
        borderColor: '#ffd79a',
    },
    profileWarningText: {
        textAlign: 'center',
        fontSize: 15,
        color: '#8a5700',
        lineHeight: 22,
        marginBottom: 12,
    },
    createProfileButton: {
        backgroundColor: Colors.tertiary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    createProfileButtonText: {
        color: Colors.primary,
        fontWeight: '700',
        fontSize: 15,
    },
});

export default StudentViewProject;
