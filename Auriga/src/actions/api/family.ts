import { api } from './client';
import type { ApiResponse, FamilyMember, CreateFamilyMemberRequest, UpdateFamilyMemberRequest } from '../../types';

// Family member API functions - Integrated with Gramps Web API
export const familyAPI = {
  // Get all people (family members) from the tree
  getAllFamilyMembers: async (): Promise<ApiResponse<FamilyMember[]>> => {
    try {
      // Gramps uses /api/people/ with extend=all for full data
      const response = await api.get('/api/people/?extend=all&profile=all');
      // Transform Gramps data to match our interface
      const familyMembers: FamilyMember[] = response.data.map((person: any) => ({
        _id: person.handle,
        name: `${person.primary_name.first_name} ${person.primary_name.surname_list[0]?.surname || ''}`.trim(),
        role: person.gender === 1 ? 'Father' : person.gender === 2 ? 'Mother' : 'Child',
        age: 0, // Gramps doesn't store age directly
        bloodGroup: '', // Not in Gramps basic data
        description: '',
        userId: 'admin', // In single-tree mode, all belong to admin
        createdAt: new Date(person.change * 1000).toISOString(),
        updatedAt: new Date(person.change * 1000).toISOString()
      }));
      return { success: true, data: familyMembers };
    } catch (error: any) {
      console.error('Get family members failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch family members'
      };
    }
  },

  getFamilyMembersByUserId: async (userId: string): Promise<ApiResponse<FamilyMember[]>> => {
    // In single-tree mode, all people belong to the admin user
    return await familyAPI.getAllFamilyMembers();
  },

  getFamilyMemberById: async (id: string): Promise<ApiResponse<FamilyMember>> => {
    try {
      // Get specific person by handle
      const response = await api.get(`/api/people/${id}?extend=all&profile=all`);
      const person = response.data;
      const familyMember: FamilyMember = {
        _id: person.handle,
        name: `${person.primary_name.first_name} ${person.primary_name.surname_list[0]?.surname || ''}`.trim(),
        role: person.gender === 1 ? 'Father' : person.gender === 2 ? 'Mother' : 'Child',
        age: 0,
        bloodGroup: '',
        description: '',
        userId: 'admin',
        createdAt: new Date(person.change * 1000).toISOString(),
        updatedAt: new Date(person.change * 1000).toISOString()
      };
      return { success: true, data: familyMember };
    } catch (error: any) {
      console.error('Get family member failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch family member'
      };
    }
  },

  // Add a person (family member) to the Gramps database
  addFamilyMember: async (memberData: CreateFamilyMemberRequest): Promise<ApiResponse<FamilyMember>> => {
    try {
      // Parse name for Gramps format
      const nameParts = memberData.name.split(' ');
      const firstName = nameParts[0] || '';
      const surname = nameParts.slice(1).join(' ') || 'Unknown';

      // Create Gramps person object - exact minimal structure
      const personData = {
        "_class": "Person",
        "primary_name": {
          "_class": "Name",
          "surname_list": [{"_class": "Surname", "surname": surname}],
          "first_name": firstName
        },
        "gender": memberData.role === 'Father' ? 1 : memberData.role === 'Mother' ? 2 : 0
      };

      const response = await api.post('/api/people/', personData);
      const person = response.data;

      // Transform response to match our interface
      const familyMember: FamilyMember = {
        _id: person.handle,
        name: memberData.name,
        role: memberData.role,
        age: memberData.age,
        bloodGroup: memberData.bloodGroup,
        description: memberData.description,
        userId: memberData.userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return { success: true, data: familyMember };
    } catch (error: any) {
      console.error('Add family member failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to add family member'
      };
    }
  },

  updateFamilyMember: async (id: string, memberData: UpdateFamilyMemberRequest): Promise<ApiResponse<FamilyMember>> => {
    try {
      // For Gramps, we need to construct the update payload - exact backend structure
      const updateData: any = {
        "_class": "Person"
      };

      if (memberData.name) {
        const nameParts = memberData.name.split(' ');
        const firstName = nameParts[0] || '';
        const surname = nameParts.slice(1).join(' ') || 'Unknown';

        updateData.primary_name = {
          "_class": "Name",
          "surname_list": [
            {
              "_class": "Surname",
              "surname": surname
            }
          ],
          "first_name": firstName
        };
      }

      // Include all required fields for update
      updateData.birth_ref_index = -1;
      updateData.death_ref_index = -1;
      updateData.event_ref_list = [];
      updateData.family_list = [];
      updateData.parent_family_list = [];
      updateData.media_list = [];
      updateData.address_list = [];
      updateData.attribute_list = [];
      updateData.url_list = [];
      updateData.lds_ord_list = [];
      updateData.citation_list = [];
      updateData.note_list = [];
      updateData.tag_list = [];
      updateData.private = false;

      const response = await api.put(`/api/people/${id}`, updateData);

      // Get updated person data
      const personResponse = await api.get(`/api/people/${id}`);
      const person = personResponse.data;

      const familyMember: FamilyMember = {
        _id: person.handle,
        name: memberData.name || person.primary_name?.first_name + ' ' + (person.primary_name?.surname_list?.[0]?.surname || ''),
        role: memberData.role || (person.gender === 1 ? 'Father' : person.gender === 2 ? 'Mother' : 'Child'),
        age: memberData.age || 0,
        bloodGroup: memberData.bloodGroup || '',
        description: memberData.description || '',
        userId: 'admin',
        createdAt: new Date(person.change * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      };

      return { success: true, data: familyMember };
    } catch (error: any) {
      console.error('Update family member failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update family member'
      };
    }
  },

  deleteFamilyMember: async (id: string): Promise<ApiResponse> => {
    try {
      await api.delete(`/api/people/${id}`);
      return { success: true };
    } catch (error: any) {
      console.error('Delete family member failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete family member'
      };
    }
  },

  // Get family tree data - organized by generations for proper multi-generational display
  getFamilyTreeData: async (userId: string): Promise<ApiResponse<FamilyTreeData>> => {
    try {
      const peopleResponse = await api.get('/api/people/?extend=all&profile=all');
      const familiesResponse = await api.get('/api/families/?extend=all');

      const people = peopleResponse.data;
      const families = familiesResponse.data;

      // Build relationship maps
      const parentChildMap = new Map<string, string[]>();
      const childParentMap = new Map<string, string[]>();
      const personMap = new Map<string, any>();

      // Build people lookup map
      people.forEach((person: any) => {
        personMap.set(person.handle, person);
      });

      // Build parent-child relationships
      families.forEach((family: any) => {
        const fatherId = family.father_handle;
        const motherId = family.mother_handle;
        const children = family.child_ref_list || [];

        children.forEach((child: any) => {
          const childId = child.ref;

          // Add to parent-child map
          if (fatherId) {
            if (!parentChildMap.has(fatherId)) parentChildMap.set(fatherId, []);
            parentChildMap.get(fatherId)!.push(childId);
          }
          if (motherId) {
            if (!parentChildMap.has(motherId)) parentChildMap.set(motherId, []);
            parentChildMap.get(motherId)!.push(childId);
          }

          // Add to child-parent map
          if (!childParentMap.has(childId)) childParentMap.set(childId, []);
          if (fatherId) childParentMap.get(childId)!.push(fatherId);
          if (motherId) childParentMap.get(childId)!.push(motherId);
        });
      });

      // Find root ancestors (people with no parents)
      const rootAncestors = people
        .filter((person: any) => !childParentMap.has(person.handle))
        .map((person: any) => person.handle);

      // Organize people by generations using BFS
      const generationMap = new Map<number, Person[]>();
      const visited = new Set<string>();
      const queue: { id: string; generation: number }[] = [];

      // Start with root ancestors in generation 0
      rootAncestors.forEach((ancestorId: string) => {
        if (personMap.has(ancestorId)) {
          queue.push({ id: ancestorId, generation: 0 });
          visited.add(ancestorId);
        }
      });

      // If no root ancestors, start with all people in generation 0
      if (queue.length === 0) {
        people.forEach((person: any) => {
          queue.push({ id: person.handle, generation: 0 });
          visited.add(person.handle);
        });
      }

      // BFS to assign generations
      while (queue.length > 0) {
        const { id, generation } = queue.shift()!;
        const person = personMap.get(id);
        if (!person) continue;

        // Add to generation
        if (!generationMap.has(generation)) {
          generationMap.set(generation, []);
        }

        // Determine branch based on relationships
        let branch: 'paternal' | 'maternal' | 'neutral' = 'neutral';
        const parents = childParentMap.get(id) || [];
        if (parents.length > 0) {
          // Check if this person has both parents (nuclear family)
          const fatherExists = parents.some(parentId => {
            const parent = personMap.get(parentId);
            return parent && parent.gender === 1; // Male
          });
          const motherExists = parents.some(parentId => {
            const parent = personMap.get(parentId);
            return parent && parent.gender === 2; // Female
          });

          if (fatherExists && motherExists) {
            branch = 'neutral'; // Complete family
          } else if (fatherExists) {
            branch = 'paternal';
          } else if (motherExists) {
            branch = 'maternal';
          }
        }

        generationMap.get(generation)!.push({
          id: person.handle,
          name: `${person.primary_name.first_name} ${person.primary_name.surname_list[0]?.surname || ''}`.trim(),
          dates: {}, // Could be populated from events
          photo: undefined, // Could be populated from media
          branch: branch
        });

        // Add children to next generation
        const children = parentChildMap.get(id) || [];
        children.forEach(childId => {
          if (!visited.has(childId) && personMap.has(childId)) {
            queue.push({ id: childId, generation: generation + 1 });
            visited.add(childId);
          }
        });
      }

      // Convert generation map to columns array
      const maxGeneration = Math.max(...Array.from(generationMap.keys()), 0);
      const columns: Person[][] = [];
      for (let gen = 0; gen <= maxGeneration; gen++) {
        columns.push(generationMap.get(gen) || []);
      }

      // Create edges showing parent-child relationships
      const edges: Edge[] = [];
      families.forEach((family: any) => {
        const fatherId = family.father_handle;
        const motherId = family.mother_handle;
        const children = family.child_ref_list || [];

        children.forEach((child: any) => {
          const childId = child.ref;
          if (fatherId && personMap.has(fatherId) && personMap.has(childId)) {
            edges.push({
              from: fatherId,
              to: childId
            });
          }
          if (motherId && personMap.has(motherId) && personMap.has(childId)) {
            edges.push({
              from: motherId,
              to: childId
            });
          }
        });
      });

      // Add spouse relationships (father-mother connections)
      families.forEach((family: any) => {
        const fatherId = family.father_handle;
        const motherId = family.mother_handle;
        if (fatherId && motherId && personMap.has(fatherId) && personMap.has(motherId)) {
          edges.push({
            from: fatherId,
            to: motherId
          });
        }
      });

      const familyTreeData: FamilyTreeData = {
        columns: columns,
        edges: edges
      };

      return { success: true, data: familyTreeData };
    } catch (error: any) {
      console.error('Get family tree data failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch family tree data'
      };
    }
  },

  getGenerationsCount: async (userId: string): Promise<ApiResponse<GenerationsData>> => {
    try {
      // Get people and families data to analyze relationships
      const [peopleResponse, familiesResponse] = await Promise.all([
        api.get('/api/people/?extend=all'),
        api.get('/api/families/?extend=all')
      ]);

      const people = peopleResponse.data;
      const families = familiesResponse.data;
      const peopleCount = people.length;

      // Build relationship graph to calculate generations
      const parentChildMap = new Map<string, string[]>();
      const childParentMap = new Map<string, string[]>();

      // Build parent-child relationships from families
      families.forEach((family: any) => {
        const fatherId = family.father_handle;
        const motherId = family.mother_handle;
        const children = family.child_ref_list || [];

        children.forEach((child: any) => {
          const childId = child.ref;

          // Add to parent-child map
          if (fatherId) {
            if (!parentChildMap.has(fatherId)) parentChildMap.set(fatherId, []);
            parentChildMap.get(fatherId)!.push(childId);
          }
          if (motherId) {
            if (!parentChildMap.has(motherId)) parentChildMap.set(motherId, []);
            parentChildMap.get(motherId)!.push(childId);
          }

          // Add to child-parent map
          if (!childParentMap.has(childId)) childParentMap.set(childId, []);
          if (fatherId) childParentMap.get(childId)!.push(fatherId);
          if (motherId) childParentMap.get(childId)!.push(motherId);
        });
      });

      // Find root ancestors (people with no parents)
      const rootAncestors = people
        .filter((person: any) => !childParentMap.has(person.handle))
        .map((person: any) => person.handle);

      // Calculate maximum depth (generations) from root ancestors
      const calculateMaxDepth = (personId: string, visited = new Set<string>()): number => {
        if (visited.has(personId)) return 0;
        visited.add(personId);

        const children = parentChildMap.get(personId) || [];
        if (children.length === 0) return 1;

        const childDepths = children.map(childId => calculateMaxDepth(childId, new Set(visited)));
        return 1 + Math.max(...childDepths);
      };

      let maxGenerations = 1;
      if (rootAncestors.length > 0) {
        const depths = rootAncestors.map((ancestorId: string) => calculateMaxDepth(ancestorId));
        maxGenerations = Math.max(...depths);
      } else if (peopleCount > 0) {
        // Fallback if no clear root ancestors
        maxGenerations = Math.max(1, Math.ceil(Math.log2(peopleCount)));
      }

      const generationsData: GenerationsData = {
        generations: maxGenerations,
        totalMembers: peopleCount,
        message: `Found ${peopleCount} family members across ${maxGenerations} generations`
      };

      return { success: true, data: generationsData };
    } catch (error: any) {
      console.error('Get generations count failed:', error);
      // Fallback to simple calculation
      try {
        const response = await api.get('/api/people/?extend=all');
        const peopleCount = response.data.length;
        const generations = Math.max(1, Math.ceil(peopleCount / 3));

        return {
          success: true,
          data: {
            generations,
            totalMembers: peopleCount,
            message: `Estimated ${peopleCount} family members across ${generations} generations`
          }
        };
      } catch (fallbackError) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch generations count'
        };
      }
    }
  },

  // Create family relationship
  createFamily: async (familyData: {
    fatherHandle?: string;
    motherHandle?: string;
    childHandles: string[];
  }): Promise<ApiResponse<any>> => {
    try {
      // Create Gramps family object - exact structure from backend
      const familyPayload = {
        "_class": "Family",
        "father_handle": familyData.fatherHandle || null,
        "mother_handle": familyData.motherHandle || null,
        "child_ref_list": familyData.childHandles.map(childHandle => ({
          "_class": "ChildRef",
          "ref": childHandle
        })),
        "event_ref_list": [],
        "media_list": [],
        "attribute_list": [],
        "citation_list": [],
        "note_list": [],
        "tag_list": []
      };

      const response = await api.post('/api/families/', familyPayload);
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Create family failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create family relationship'
      };
    }
  }
};

// Family Tree Data Types
export interface FamilyTreeData {
  columns: Person[][];
  edges: Edge[];
}

export interface Person {
  id: string;
  name: string;
  dates?: { b?: string; d?: string };
  photo?: string;
  branch?: 'paternal' | 'maternal' | 'neutral';
}

export interface Edge {
  from: string;
  to: string;
}

// Generations Data Types
export interface GenerationsData {
  generations: number;
  totalMembers: number;
  message: string;
}
